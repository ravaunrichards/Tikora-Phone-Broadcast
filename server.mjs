import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { bearerToken, supabaseConfigured, verifySupabaseUser } from './apps/api/lib/auth.mjs';
import { parseLeadFile } from './apps/api/lib/import-parser.mjs';
import { cleanText, slugify, validUuid, validateContact } from './apps/api/lib/validation.mjs';

const ROOT=path.dirname(fileURLToPath(import.meta.url));
const WEB=path.join(ROOT,'apps','web');
const SUPA=()=>process.env.SUPABASE_URL?.replace(/\/$/,'');
const KEY=()=>process.env.SUPABASE_PUBLISHABLE_KEY;
const MAX_BODY=2_000_000;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.ico':'image/x-icon','.json':'application/json'};

function json(res,status,payload,headers={}) {
  const body=JSON.stringify(payload);
  res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers});
  res.end(body);
}
async function readJson(req) {
  let body='',size=0;
  for await (const chunk of req) {
    size+=chunk.length;
    if(size>MAX_BODY) throw Object.assign(new Error('Request body exceeds 2 MB.'),{status:413});
    body+=chunk.toString('utf8');
  }
  if(!body) return {};
  try{return JSON.parse(body);}catch{return Object.assign({}, {__invalidJson:true});}
}
function supaUrl(resource) { return `${SUPA()}/rest/v1/${resource}`; }
async function supa(token,resource,{method='GET',body,prefer,head=false}={}) {
  const headers={apikey:KEY(),Authorization:`Bearer ${token}`,Accept:'application/json'};
  if(body!==undefined) headers['content-type']='application/json';
  if(prefer) headers.Prefer=prefer;
  const response=await fetch(supaUrl(resource),{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  const text=await response.text();
  let data=null; try{data=text?JSON.parse(text):null;}catch{data=text;}
  if(!response.ok) throw Object.assign(new Error(data?.message ?? data?.hint ?? 'Database request failed.'),{status:response.status,code:data?.code,details:data?.details});
  return {data,headers:response.headers};
}
async function countRows(token,table,filters) {
  const query=new URLSearchParams({select:'id',...filters});
  const result=await supa(token,`${table}?${query}`,{method:'HEAD',prefer:'count=exact'});
  const range=result.headers.get('content-range')??'*/0';
  const count=Number(range.split('/')[1]);
  return Number.isFinite(count)?count:0;
}
async function workspace(token,userId,workspaceId) {
  if(!validUuid(workspaceId)) throw Object.assign(new Error('A valid workspace is required.'),{status:400});
  const q=new URLSearchParams({select:'id,name,slug,created_at',id:`eq.${workspaceId}`,owner_id:`eq.${userId}`,limit:'1'});
  const {data}=await supa(token,`lead_broadcast_workspaces?${q}`);
  if(!data?.length) throw Object.assign(new Error('Workspace not found.'),{status:404});
  return data[0];
}
async function requireAuth(req) {
  const token=bearerToken(req.headers.authorization??'');
  if(!token) throw Object.assign(new Error('Authentication required.'),{status:401});
  const user=await verifySupabaseUser(token);
  return {token,user};
}
function filtersForWorkspace(id,extra={}) {
  return new URLSearchParams({select:'*',workspace_id:`eq.${id}`,...extra});
}
async function apiRoute(req,res,url) {
  if(req.method==='GET' && url.pathname==='/api')
    return json(res,200,{service:'tikora-lead-broadcast',status:'ok',health:'/api/health',liveCallingEnabled:false});
  if(req.method==='GET' && url.pathname==='/api/health')
    return json(res,200,{service:'tikora-lead-broadcast',status:'ok',runtime:process.version,supabaseConfigured:supabaseConfigured(),liveCallingEnabled:false,timestamp:new Date().toISOString()});
  if(req.method==='GET' && url.pathname==='/api/config')
    return json(res,200,{configured:supabaseConfigured(),supabaseUrl:SUPA()??null,publishableKey:KEY()??null});
  if(!url.pathname.startsWith('/api/')) return false;
  const {token,user}=await requireAuth(req);
  const body=['POST','PUT','PATCH'].includes(req.method)?await readJson(req):{};
  if(body.__invalidJson) return json(res,400,{error:'Request body must be valid JSON.'});

  if(req.method==='GET' && url.pathname==='/api/workspaces'){
    const q=new URLSearchParams({select:'id,name,slug,created_at',owner_id:`eq.${user.id}`,order:'created_at.asc'});
    const {data}=await supa(token,`lead_broadcast_workspaces?${q}`);
    return json(res,200,{workspaces:data??[]});
  }
  if(req.method==='POST' && url.pathname==='/api/workspaces'){
    const name=cleanText(body.name,100);
    if(!name||name.length<2) return json(res,400,{error:'Workspace name must have at least two characters.'});
    const slug=`${slugify(name)||'workspace'}-${randomUUID().slice(0,8)}`;
    const {data}=await supa(token,'lead_broadcast_workspaces?select=id,name,slug,created_at',{
      method:'POST',prefer:'return=representation',body:{owner_id:user.id,name,slug}
    });
    return json(res,201,{workspace:data[0]});
  }
  if(req.method==='GET' && url.pathname==='/api/dashboard'){
    const ws=await workspace(token,user.id,url.searchParams.get('workspaceId'));
    const w=ws.id;
    const [contacts,campaigns,suppressions,eligible]=await Promise.all([
      countRows(token,'lead_broadcast_contacts',{workspace_id:`eq.${w}`}),
      countRows(token,'lead_broadcast_campaigns',{workspace_id:`eq.${w}`}),
      countRows(token,'lead_broadcast_suppressions',{workspace_id:`eq.${w}`}),
      countRows(token,'lead_broadcast_contact_voice_eligibility',{workspace_id:`eq.${w}`,eligible_for_voice:'eq.true'})
    ]);
    return json(res,200,{workspace:ws,totals:{contacts,campaigns,suppressed:suppressions,voiceEligible:eligible}});
  }
  if(req.method==='GET' && url.pathname==='/api/contacts'){
    const ws=await workspace(token,user.id,url.searchParams.get('workspaceId'));
    const q=new URLSearchParams({select:'id,full_name,company,phone,phone_normalized,phone_e164,country_iso2,email,city,region,postal_code,sic_description,sic_code,created_at',workspace_id:`eq.${ws.id}`,order:'created_at.desc',limit:'200'});
    const {data}=await supa(token,`lead_broadcast_contacts?${q}`);
    return json(res,200,{contacts:data??[]});
  }
  if(req.method==='POST' && url.pathname==='/api/contacts'){
    await workspace(token,user.id,body.workspaceId);
    const validation=validateContact(body);
    if(!validation.valid) return json(res,400,{error:validation.errors.join(' '),details:validation.errors});
    const {data}=await supa(token,'lead_broadcast_contacts?select=id,full_name,company,phone,phone_e164,email,created_at',{
      method:'POST',prefer:'return=representation',body:{...validation.value,owner_id:user.id,workspace_id:body.workspaceId}
    });
    return json(res,201,{contact:data[0]});
  }
  if(req.method==='POST' && url.pathname==='/api/imports/preview'){
    const preview=parseLeadFile(body.rawText);
    return json(res,200,{
      delimiter:preview.delimiter,headers:preview.headers,mappedColumns:preview.mappedColumns,unmappedColumns:preview.unmappedColumns,
      totalRows:preview.totalRows,acceptedCount:preview.acceptedCount,rejectedCount:preview.rejectedCount,
      validRows:preview.validRows.slice(0,20).map(({source_row,import_warnings,...row})=>({source_row,import_warnings,full_name:row.full_name,company:row.company,phone:row.phone})),
      rejectedRows:preview.rejectedRows.slice(0,50),warnings:preview.warnings
    });
  }
  if(req.method==='POST' && url.pathname==='/api/imports/commit'){
    await workspace(token,user.id,body.workspaceId);
    const preview=parseLeadFile(body.rawText);
    if(preview.validRows.length>500) return json(res,413,{error:'This initial release accepts up to 500 valid rows per transaction. Background batch imports are not enabled yet.'});
    if(!preview.validRows.length) return json(res,400,{error:'There are no valid rows to import.',rejectedRows:preview.rejectedRows.slice(0,50)});
    const rows=preview.validRows.map(({source_row,import_warnings,...row})=>row);
    const {data}=await supa(token,'rpc/lead_broadcast_import_contacts',{method:'POST',body:{p_workspace_id:body.workspaceId,p_rows:rows}});
    return json(res,201,{result:data,rejectedRows:preview.rejectedRows.slice(0,50),warnings:preview.warnings});
  }
  if(req.method==='GET' && url.pathname==='/api/campaigns'){
    const ws=await workspace(token,user.id,url.searchParams.get('workspaceId'));
    const q=new URLSearchParams({select:'id,name,purpose,status,time_zone,created_at',workspace_id:`eq.${ws.id}`,order:'created_at.desc',limit:'100'});
    const {data}=await supa(token,`lead_broadcast_campaigns?${q}`);
    return json(res,200,{campaigns:data??[]});
  }
  if(req.method==='POST' && url.pathname==='/api/campaigns'){
    await workspace(token,user.id,body.workspaceId);
    const name=cleanText(body.name,120),purpose=cleanText(body.purpose,500),timeZone=cleanText(body.timeZone,80)||'America/Jamaica';
    try{new Intl.DateTimeFormat('en',{timeZone}).format();}catch{return json(res,400,{error:'Select a valid IANA time zone.'});}
    if(!name||name.length<3||!purpose) return json(res,400,{error:'Campaign name and purpose are required.'});
    const {data}=await supa(token,'lead_broadcast_campaigns?select=id,name,purpose,status,time_zone,created_at',{
      method:'POST',prefer:'return=representation',body:{owner_id:user.id,workspace_id:body.workspaceId,name,purpose,time_zone:timeZone,status:'draft'}
    });
    return json(res,201,{campaign:data[0],liveCallingEnabled:false});
  }
  if(req.method==='GET' && url.pathname==='/api/compliance'){
    const ws=await workspace(token,user.id,url.searchParams.get('workspaceId'));
    const f={workspace_id:`eq.${ws.id}`};
    const [voiceEligible,suppressed,consentEvidenceRecords]=await Promise.all([
      countRows(token,'lead_broadcast_contact_voice_eligibility',{...f,eligible_for_voice:'eq.true'}),
      countRows(token,'lead_broadcast_suppressions',f),
      countRows(token,'lead_broadcast_consent_records',f)
    ]);
    return json(res,200,{voiceEligible,suppressed,consentEvidenceRecords,liveCallingEnabled:false,note:'No dialer is connected. No contact can be called from this application.'});
  }
  const consentMatch=/^\/api\/contacts\/([0-9a-f-]+)\/(consent|suppress)$/i.exec(url.pathname);
  if(req.method==='POST' && consentMatch){
    const [,contactId,action]=consentMatch;
    if(!validUuid(contactId)) return json(res,400,{error:'Invalid contact identifier.'});
    await workspace(token,user.id,body.workspaceId);
    const q=new URLSearchParams({select:'id,phone_normalized',id:`eq.${contactId}`,workspace_id:`eq.${body.workspaceId}`,limit:'1'});
    const {data:contacts}=await supa(token,`lead_broadcast_contacts?${q}`);
    const contact=contacts?.[0];
    if(!contact) return json(res,404,{error:'Contact not found.'});
    if(action==='consent'){
      const purpose=cleanText(body.purpose,240),evidence=cleanText(body.evidenceRef,500),source=cleanText(body.source,120);
      if(!purpose||!evidence||!source) return json(res,400,{error:'Purpose, evidence reference and source are required. Do not grant consent without actual evidence.'});
      const {data}=await supa(token,'lead_broadcast_consent_records?select=id,contact_id,channel,purpose,status,captured_at',{
        method:'POST',prefer:'return=representation',body:{
          owner_id:user.id,workspace_id:body.workspaceId,contact_id:contact.id,channel:'voice',purpose,status:'granted',
          source,evidence_ref:evidence,notice_version:cleanText(body.noticeVersion,80),captured_by:user.id
        }
      });
      return json(res,201,{consent:data[0]});
    }
    const {data}=await supa(token,'lead_broadcast_suppressions?on_conflict=workspace_id,phone_normalized',{
      method:'POST',prefer:'resolution=ignore-duplicates,return=representation',body:{
        owner_id:user.id,workspace_id:body.workspaceId,contact_id:contact.id,phone_normalized:contact.phone_normalized,
        reason:cleanText(body.reason,240)||'Operator suppression',source:cleanText(body.source,120)||'TIKORA Lead Broadcast',created_by:user.id
      }
    });
    return json(res,201,{suppressed:true,entry:data?.[0]??null});
  }
  return json(res,404,{error:'API endpoint not found.'});
}

const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self' https://tikora-frontend-v2-tgs5.onrender.com; object-src 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self' https://*.supabase.co");
  if(process.env.NODE_ENV==='production' && req.headers['x-forwarded-proto']==='https') res.setHeader('Strict-Transport-Security','max-age=31536000; includeSubDomains');
  const url=new URL(req.url??'/',`http://${req.headers.host??'localhost'}`);
  try{
    if(url.pathname==='/api' || url.pathname.startsWith('/api/')){
      try{
        const handled=await apiRoute(req,res,url);
        if(handled===false) return json(res,404,{error:'Not found.'});
      }catch(error){
        const status=error.status??(error.code==='23505'?409:400);
        if(status>=500) console.error('[lead-broadcast]',error.message);
        return json(res,status,{error:status>=500&&process.env.NODE_ENV==='production'?'An unexpected service error occurred.':error.message});
      }
      return;
    }
    if(req.method!=='GET' && req.method!=='HEAD') return json(res,405,{error:'Method not allowed.'});
    const relative=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
    const file=path.resolve(WEB,'.'+relative);
    if(!file.startsWith(WEB+path.sep)) return json(res,403,{error:'Forbidden.'});
    const info=await stat(file);
    if(!info.isFile()) return json(res,404,{error:'Not found.'});
    const content=await readFile(file);
    res.writeHead(200,{'content-type':MIME[path.extname(file)]??'application/octet-stream','cache-control':path.basename(file)==='index.html'?'no-cache':'public, max-age=3600'});
    res.end(req.method==='HEAD'?undefined:content);
  }catch(error){
    const status=error.status??(error.code==='ENOENT'?404:500);
    if(status>=500) console.error('[lead-broadcast]',error.message);
    return json(res,status,status===404?{error:'Not found.'}:{error:status>=500?'Unexpected service error.':error.message});
  }
});
const port=Number(process.env.PORT??3000);
server.listen(port,'0.0.0.0',()=>console.log(`TIKORA Lead Broadcast listening on ${port}`));
export { server };
