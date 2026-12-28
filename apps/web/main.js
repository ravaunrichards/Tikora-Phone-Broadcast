import { readRefreshToken, writeRefreshToken, clearRefreshToken, readTikoraSession } from './auth-session.mjs';

const app=document.querySelector('#app');
let config=null, accessToken=null, user=null, workspace=null, workspaces=[], activeView='overview', importText='';
const $=selector=>document.querySelector(selector);
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cleanError=payload=>payload?.message??payload?.error??'The request could not be completed.';

async function authRequest(path,body){
  const response=await fetch(`${config.supabaseUrl}/auth/v1${path}`,{method:'POST',headers:{apikey:config.publishableKey,'content-type':'application/json'},body:JSON.stringify(body)});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(cleanError(data));
  return data;
}
async function refreshSession(){
  if(window.TIKORA?.auth?.refreshSession){
    try{
      const result=await window.TIKORA.auth.refreshSession();
      const session=result?.data?.session;
      if(session?.access_token){
        accessToken=session.access_token;user=session.user??null;
        if(session.refresh_token)writeRefreshToken(localStorage,session.refresh_token);
        return true;
      }
    }catch{}
  }
  if(window.TIKORA?.auth?.getSession){
    try{
      const result=await window.TIKORA.auth.getSession();
      const session=result?.data?.session;
      if(session?.access_token){
        accessToken=session.access_token;user=session.user??null;
        if(session.refresh_token)writeRefreshToken(localStorage,session.refresh_token);
        return true;
      }
    }catch{}
  }
  const refreshToken=readRefreshToken(localStorage,sessionStorage);
  if(!refreshToken) return false;
  try{
    const data=await authRequest('/token?grant_type=refresh_token',{refresh_token:refreshToken});
    accessToken=data.access_token;user=data.user;writeRefreshToken(localStorage,data.refresh_token);
    return true;
  }catch{clearRefreshToken(localStorage,sessionStorage);return false;}
}
async function api(path,options={},retry=true){
  const token=window.TIKORA?.auth?.getAccessToken ? await window.TIKORA.auth.getAccessToken() : accessToken;
  const response=await fetch(path,{...options,headers:{'content-type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{}),...(options.headers??{})}});
  const data=await response.json().catch(()=>({}));
  if(response.status===401 && retry && await refreshSession()) return api(path,options,false);
  if(!response.ok) throw new Error(cleanError(data));
  return data;
}
function notify(message,type='info'){
  const el=$('#notice');if(!el)return;
  el.textContent=message;el.className=`notice notice-${type}`;el.hidden=false;
  setTimeout(()=>{el.hidden=true;},5500);
}
function renderSetup(){
 app.innerHTML=`<main class="center"><section class="setup-card"><div class="brand-mark">T</div><p class="eyebrow">TIKORA PLATFORM</p><h1>Lead Broadcast setup required</h1><p class="muted">Configure the existing TIKORA Supabase project URL and publishable key in the service environment. Never place a service-role key in this application.</p><div class="code-lines">SUPABASE_URL<br>SUPABASE_PUBLISHABLE_KEY</div></section></main>`;
}
function renderLogin(){
 app.innerHTML=`<main class="login-layout"><section class="login-side"><div class="brand"><span class="brand-mark">T</span><span>TIKORA <b>LEAD BROADCAST</b></span></div><div class="hero-copy"><p class="eyebrow">LEAD OPERATIONS, REFINED</p><h1>Run every campaign with clarity and control.</h1><p>One workspace for leads, consent evidence, messages and campaign planning.</p></div><small>A TIKORA product · Secure by design</small></section><section class="login-main"><form class="login-card" id="login-form"><p class="eyebrow">WELCOME BACK</p><h2>Sign in to continue</h2><p class="muted">Use your existing TIKORA account.</p><label>Email address<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button class="button primary wide">Sign in securely →</button><div id="login-error" class="error" role="alert"></div><p class="small muted">Account access and password recovery remain managed by TIKORA Auth.</p></form></section></main>`;
 $('#login-form').addEventListener('submit',async event=>{
  event.preventDefault();const form=new FormData(event.currentTarget),button=event.currentTarget.querySelector('button'),error=$('#login-error');
  button.disabled=true;button.textContent='Signing in…';error.textContent='';
  try{const data=await authRequest('/token?grant_type=password',{email:form.get('email'),password:form.get('password')});accessToken=data.access_token;user=data.user;writeRefreshToken(localStorage,data.refresh_token);await bootstrap();}
  catch(err){error.textContent=err.message;button.disabled=false;button.textContent='Sign in securely →';}
 });
}
async function signOut(){
 const parentOrigin='https://tikora-frontend-v2-tgs5.onrender.com';
 if(window.parent!==window){
  window.parent.postMessage({type:'TIKORA_LEAD_BROADCAST_SIGN_OUT'},parentOrigin);
  clearRefreshToken(localStorage,sessionStorage);
  accessToken=null;user=null;workspace=null;workspaces=[];renderLogin();
  return;
 }
 try{
  if(window.TIKORA?.auth?.signOut) await window.TIKORA.auth.signOut();
  else if(accessToken) await fetch(`${config.supabaseUrl}/auth/v1/logout`,{method:'POST',headers:{apikey:config.publishableKey,Authorization:`Bearer ${accessToken}`}});
 }finally{
  clearRefreshToken(localStorage,sessionStorage);
  accessToken=null;user=null;workspace=null;workspaces=[];renderLogin();
 }
}
function renderWorkspaceChooser(){
 app.innerHTML=`<main class="center"><section class="setup-card"><div class="brand-mark">T</div><p class="eyebrow">YOUR WORKSPACE</p><h1>Create your Lead Broadcast workspace</h1><p class="muted">Lead records remain separate from TIKORA's personal address book and social contacts.</p><form id="workspace-form"><label>Workspace name<input name="name" maxlength="100" required placeholder="My Lead Operations"></label><button class="button primary wide">Create workspace</button></form><button id="logout" class="text-button">Sign out</button></section></main>`;
 $('#workspace-form').addEventListener('submit',async e=>{e.preventDefault();try{const result=await api('/api/workspaces',{method:'POST',body:JSON.stringify({name:new FormData(e.currentTarget).get('name')})});workspace=result.workspace;workspaces=[workspace];renderShell();await renderView();}catch(err){notify(err.message,'error');}});
 $('#logout').addEventListener('click',signOut);
}
function renderShell(){
 const nav=[['overview','Overview','⌂'],['contacts','Lead contacts','◉'],['imports','Import leads','⇧'],['campaigns','Campaigns','▤'],['compliance','Compliance','◇']];
 app.innerHTML=`<div class="shell"><aside class="sidebar"><div class="brand"><span class="brand-mark">T</span><span>TIKORA <b>LEAD BROADCAST</b></span></div><div class="workspace-chip">● ${escapeHtml(workspace.name)}</div><p class="nav-caption">WORKSPACE</p><nav>${nav.map(([id,label,icon])=>`<button class="nav-item ${activeView===id?'active':''}" data-view="${id}"><span>${icon}</span>${label}</button>`).join('')}</nav><div class="sidebar-foot"><div class="safe-tag">● Calling disabled</div><p>This environment cannot place calls.</p><button id="logout" class="nav-item">↗ Sign out</button></div></aside><main class="main"><header class="topbar"><div><small>TIKORA / LEAD BROADCAST</small><strong id="title">Overview</strong></div><span class="user-pill">${escapeHtml(user?.email??'TIKORA user')}</span></header><div id="notice" class="notice" hidden></div><section id="view" class="view"><div class="loading">Loading workspace…</div></section></main></div>`;
 document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',async()=>{activeView=button.dataset.view;document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x===button));await renderView();}));
 $('#logout').addEventListener('click',signOut);
}
const count=n=>Number(n??0).toLocaleString();
function wireGo(){document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',async()=>{activeView=b.dataset.go;document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===activeView));await renderView();}));}
async function renderView(){
 const view=$('#view'),labels={overview:'Overview',contacts:'Lead contacts',imports:'Import leads',campaigns:'Campaigns',compliance:'Compliance centre'};
 $('#title').textContent=labels[activeView]??'Overview';view.innerHTML='<div class="loading">Loading…</div>';
 if(activeView==='overview'){
  const {totals}=await api(`/api/dashboard?workspaceId=${workspace.id}`);
  view.innerHTML=`<div class="page-head"><div><p class="eyebrow">COMMAND CENTRE</p><h1>Good to see you.</h1><p class="muted">Your lead operations and campaign preparation at a glance.</p></div><span class="pill">Workspace active</span></div><div class="stats">
  <article><span>Total contacts</span><strong>${count(totals.contacts)}</strong><small>In this workspace</small></article><article><span>Voice eligible</span><strong>${count(totals.voiceEligible)}</strong><small>Explicit evidence on file</small></article><article><span>Suppressed</span><strong>${count(totals.suppressed)}</strong><small>Excluded numbers</small></article><article><span>Campaigns</span><strong>${count(totals.campaigns)}</strong><small>Drafts and plans</small></article></div>
  <div class="columns"><article class="panel"><p class="eyebrow">CAMPAIGN READINESS</p><h2>Prepare before you launch</h2><span class="pill warning">Dialing unavailable</span><p class="muted">Manage leads, record evidence and prepare campaign drafts. The provider adapter and compliant call queue are not connected, so this product cannot place calls.</p><div class="bar"><span></span></div><div class="bar-meta"><span>Lead and compliance foundation</span><b>Foundation build</b></div><div class="actions"><button class="button primary" data-go="imports">Import leads</button><button class="button secondary" data-go="campaigns">Create campaign</button></div></article><article class="panel"><p class="eyebrow">SAFETY STATUS</p><h2>Consent first. Always.</h2><p class="muted">An imported phone number does not establish permission to call. Explicit consent and a clear suppression check are required before any future campaign.</p><button class="text-button" data-go="compliance">Open compliance centre →</button></article></div>`;wireGo();
 }else if(activeView==='contacts'){
  const {contacts}=await api(`/api/contacts?workspaceId=${workspace.id}`);
  view.innerHTML=`<div class="page-head"><div><p class="eyebrow">YOUR DATABASE</p><h1>Lead contacts</h1><p class="muted">Separate from your TIKORA personal contact list.</p></div><button id="new-contact" class="button primary">＋ Add contact</button></div><article class="panel table-panel"><div class="table-top"><b>${contacts.length} latest contacts</b><button data-go="imports" class="text-button">Import a list →</button></div><div class="table-scroll"><table><thead><tr><th>Contact</th><th>Company</th><th>Phone</th><th>Location</th><th>Added</th><th>Actions</th></tr></thead><tbody>${contacts.length?contacts.map(c=>`<tr><td><b>${escapeHtml(c.full_name||'Unnamed contact')}</b><small>${escapeHtml(c.email||'')}</small></td><td>${escapeHtml(c.company||'—')}</td><td class="mono">${escapeHtml(c.phone)}<small>${c.phone_e164?'International prefix recognized':'Country confirmation needed'}</small></td><td>${escapeHtml([c.city,c.region].filter(Boolean).join(', ')||'—')}</td><td>${new Date(c.created_at).toLocaleDateString()}</td><td><div class="row-actions"><button data-consent="${c.id}" class="mini">Consent</button><button data-suppress="${c.id}" class="mini danger">Suppress</button></div></td></tr>`).join(''):'<tr><td colspan="6" class="empty">No contacts yet. Import your first list.</td></tr>'}</tbody></table></div></article>`;
  $('#new-contact').addEventListener('click',newContactDialog);
  document.querySelectorAll('[data-consent]').forEach(b=>b.addEventListener('click',()=>consentDialog(b.dataset.consent)));
  document.querySelectorAll('[data-suppress]').forEach(b=>b.addEventListener('click',()=>suppress(b.dataset.suppress)));
  wireGo();
 }else if(activeView==='imports'){
  view.innerHTML=`<div class="page-head"><div><p class="eyebrow">LEAD INTAKE</p><h1>Import leads</h1><p class="muted">Review CSV or tab-separated data before it is saved.</p></div><span class="pill">Up to 500 valid rows per batch</span></div><div class="columns"><article class="panel"><p class="eyebrow">STEP 1</p><h2>Choose your source file</h2><label class="file-drop">⇧ <b>Choose CSV or TSV</b><small>Or paste data below</small><input id="file" type="file" accept=".csv,.tsv,.txt"></label><label>File contents<textarea id="csv" rows="11" placeholder="Phone&#9;Company&#9;City&#9;ST&#9;Zip&#9;ContactName&#10;+18765550123&#9;Example Co&#9;Kingston&#9;St Andrew&#9;00000&#9;Alex">${escapeHtml(importText)}</textarea></label><button id="preview" class="button primary wide">Preview and validate</button><p class="small muted">Twelve known legacy columns are mapped. Extra/Undefined columns are retained as custom fields.</p></article><article class="panel"><p class="eyebrow">IMPORT SAFEGUARDS</p><h2>How your data is handled</h2><ul class="safety"><li><b>01</b><div><strong>Preview first</strong><p>Review valid and rejected rows.</p></div></li><li><b>02</b><div><strong>Skip duplicates</strong><p>Existing workspace numbers are not inserted again.</p></div></li><li><b>03</b><div><strong>No consent inferred</strong><p>Imported leads are not automatically callable.</p></div></li><li><b>04</b><div><strong>No country guessing</strong><p>Unprefixed numbers are not converted to E.164.</p></div></li></ul></article></div><div id="import-result"></div>`;
  $('#file').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>2_000_000)return notify('File exceeds 2 MB.','error');importText=await file.text();$('#csv').value=importText;});
  $('#csv').addEventListener('input',e=>{importText=e.target.value;});
  $('#preview').addEventListener('click',previewImport);
 }else if(activeView==='campaigns'){
  const {campaigns}=await api(`/api/campaigns?workspaceId=${workspace.id}`);
  view.innerHTML=`<div class="page-head"><div><p class="eyebrow">PLAN AND ORGANIZE</p><h1>Campaigns</h1><p class="muted">Prepare clear, reviewable campaign drafts.</p></div></div><div class="columns"><article class="panel"><p class="eyebrow">NEW CAMPAIGN</p><h2>Campaign details</h2><form id="campaign-form"><label>Campaign name<input name="name" maxlength="120" required></label><label>Purpose<textarea name="purpose" rows="3" required></textarea></label><label>Time zone<select name="timeZone"><option>America/Jamaica</option><option>America/New_York</option><option>America/Los_Angeles</option><option>Europe/London</option><option>UTC</option></select></label><button class="button primary wide">Save campaign draft</button></form></article><article class="panel"><p class="eyebrow">CURRENT CAPABILITY</p><span class="pill warning">Planning only</span><h2>No outbound dialing</h2><p class="muted">Creating a draft does not schedule or place a call. Provider verification, approvals, compliant queues and emergency controls are not implemented yet.</p></article></div><article class="panel table-panel"><div class="table-top"><b>Your campaigns</b><small class="muted">${campaigns.length} total</small></div><div class="table-scroll"><table><thead><tr><th>Name</th><th>Purpose</th><th>Time zone</th><th>Status</th><th>Created</th></tr></thead><tbody>${campaigns.length?campaigns.map(c=>`<tr><td><b>${escapeHtml(c.name)}</b></td><td>${escapeHtml(c.purpose)}</td><td>${escapeHtml(c.time_zone)}</td><td><span class="pill">${escapeHtml(c.status)}</span></td><td>${new Date(c.created_at).toLocaleDateString()}</td></tr>`).join(''):'<tr><td colspan="5" class="empty">No campaign drafts yet.</td></tr>'}</tbody></table></div></article>`;
  $('#campaign-form').addEventListener('submit',createCampaign);
 }else if(activeView==='compliance'){
  const result=await api(`/api/compliance?workspaceId=${workspace.id}`);
  view.innerHTML=`<div class="page-head"><div><p class="eyebrow">TRUST AND ELIGIBILITY</p><h1>Compliance centre</h1><p class="muted">Consent evidence and suppression are essential platform controls.</p></div><span class="pill warning">No live dialing</span></div><div class="stats three"><article><span>Voice eligible</span><strong>${count(result.voiceEligible)}</strong><small>Latest consent granted and not suppressed</small></article><article><span>Suppressed</span><strong>${count(result.suppressed)}</strong><small>Durably blocked numbers</small></article><article><span>Consent records</span><strong>${count(result.consentEvidenceRecords)}</strong><small>Append-only evidence records</small></article></div><article class="panel"><p class="eyebrow">MANDATORY BEFORE FUTURE CALLS</p><h2>Pre-dial checks</h2><ul class="checklist"><li>Verify evidence for the contact, purpose and voice channel.</li><li>Re-check suppression immediately before provider submission.</li><li>Enforce recipient-local contact windows, attempt caps and expiry.</li><li>Apply opt-outs durably across re-imports and campaign copies.</li><li>Validate local caller-ID, recording, transfer and disclosure rules.</li><li>Test pause, stop and global emergency-stop controls.</li></ul><p class="small muted">${escapeHtml(result.note)}</p></article>`;
 }
}
async function previewImport(){
 importText=$('#csv').value;if(!importText.trim())return notify('Choose a file or paste lead data first.','error');
 try{
  const p=await api('/api/imports/preview',{method:'POST',body:JSON.stringify({rawText:importText})});
  $('#import-result').innerHTML=`<article class="panel"><div class="panel-top"><div><p class="eyebrow">STEP 2 · REVIEW</p><h2>Import preview</h2></div><button id="commit" class="button primary" ${p.acceptedCount?'':'disabled'}>Save ${p.acceptedCount} valid rows</button></div><div class="preview-stats"><div><b>${p.totalRows}</b><small>Total rows</small></div><div><b class="good">${p.acceptedCount}</b><small>Valid</small></div><div><b class="bad">${p.rejectedCount}</b><small>Rejected</small></div></div><p class="small muted">Mapped: ${escapeHtml(p.mappedColumns.join(', '))} · Unmapped: ${escapeHtml(p.unmappedColumns.join(', ')||'None')}</p>${p.warnings.map(w=>`<p class="warning-note">${escapeHtml(w)}</p>`).join('')}${p.rejectedRows.length?'<h3>Rows needing attention</h3><div class="rejected">'+p.rejectedRows.map(r=>`<p><b>Row ${r.row}</b> · ${escapeHtml(r.phone)}<br>${escapeHtml(r.errors.join(' '))}</p>`).join('')+'</div>':''}<p class="small muted">All rows are revalidated at commit. Initial transaction limit: 500 valid rows.</p></article>`;
  $('#commit')?.addEventListener('click',commitImport);
 }catch(err){$('#import-result').innerHTML=`<article class="panel error">${escapeHtml(err.message)}</article>`;}
}
async function commitImport(){
 const button=$('#commit');button.disabled=true;button.textContent='Saving…';
 try{const {result}=await api('/api/imports/commit',{method:'POST',body:JSON.stringify({workspaceId:workspace.id,rawText:importText})});notify(`Import saved: ${result.inserted} new; ${result.duplicates_skipped} duplicates skipped.`,'success');importText='';await renderView();}
 catch(err){button.disabled=false;button.textContent='Retry save';notify(err.message,'error');}
}
async function createCampaign(e){
 e.preventDefault();const f=new FormData(e.currentTarget),b=e.currentTarget.querySelector('button');b.disabled=true;
 try{await api('/api/campaigns',{method:'POST',body:JSON.stringify({workspaceId:workspace.id,name:f.get('name'),purpose:f.get('purpose'),timeZone:f.get('timeZone')})});notify('Draft saved. Live calling remains disabled.','success');await renderView();}
 catch(err){b.disabled=false;notify(err.message,'error');}
}
function dialog(content,ready){
 const box=document.createElement('div');box.className='overlay';box.innerHTML=`<section class="dialog">${content}</section>`;box.addEventListener('click',e=>{if(e.target===box)box.remove();});document.body.append(box);ready(box);
}
function closeButton(){return '<button class="close" aria-label="Close">×</button>';}
function newContactDialog(){
 dialog(`${closeButton()}<p class="eyebrow">ADD A LEAD</p><h2>New contact</h2><form id="contact-form"><label>Contact name<input name="full_name"></label><label>Company<input name="company"></label><label>Phone<input name="phone" required placeholder="+18765550123"></label><label>Country code<input name="country_iso2" maxlength="2" placeholder="JM"></label><label>Email<input name="email" type="email"></label><label>City<input name="city"></label><label>Region / state<input name="region"></label><label>Postal code<input name="postal_code"></label><button class="button primary wide">Save contact</button></form><p class="small muted">Adding a contact does not grant consent.</p>`,box=>{
  box.querySelector('.close').onclick=()=>box.remove();
  box.querySelector('form').onsubmit=async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.currentTarget).entries());body.workspaceId=workspace.id;try{await api('/api/contacts',{method:'POST',body:JSON.stringify(body)});box.remove();notify('Contact saved. Consent is not assumed.','success');await renderView();}catch(err){notify(err.message,'error');}};
 });
}
function consentDialog(id){
 dialog(`${closeButton()}<p class="eyebrow">CONSENT EVIDENCE</p><h2>Record voice consent</h2><p class="muted small">Only record consent when actual evidence exists for this person, purpose and channel.</p><form><label>Purpose<input name="purpose" required></label><label>Evidence reference<input name="evidenceRef" required placeholder="Form, CRM record or evidence ID"></label><label>Evidence source<input name="source" required></label><label>Notice version<input name="noticeVersion"></label><button class="button primary wide">Save evidence</button></form>`,box=>{
  box.querySelector('.close').onclick=()=>box.remove();
  box.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);try{await api(`/api/contacts/${id}/consent`,{method:'POST',body:JSON.stringify({workspaceId:workspace.id,purpose:f.get('purpose'),evidenceRef:f.get('evidenceRef'),source:f.get('source'),noticeVersion:f.get('noticeVersion')})});box.remove();notify('Consent evidence recorded.','success');await renderView();}catch(err){notify(err.message,'error');}};
 });
}
async function suppress(id){
 if(!confirm('Suppress this phone number from voice campaign eligibility? This is a durable action.'))return;
 try{await api(`/api/contacts/${id}/suppress`,{method:'POST',body:JSON.stringify({workspaceId:workspace.id,reason:'Operator suppression',source:'TIKORA Lead Broadcast'})});notify('Number suppressed.','success');await renderView();}
 catch(err){notify(err.message,'error');}
}
async function bootstrap(){
 if(!accessToken&&!await refreshSession())return renderLogin();
 try{
  const result=await api('/api/workspaces');workspaces=result.workspaces;
  if(!workspaces.length)return renderWorkspaceChooser();
  workspace=workspace&&workspaces.find(x=>x.id===workspace.id)?workspace:workspaces[0];
  renderShell();await renderView();
 }catch(err){notify(err.message,'error');renderLogin();}
}
async function adoptTikoraSession(){
 if(window.TIKORA?.auth?.getSession){
  const result=await window.TIKORA.auth.getSession();
  const session=result?.data?.session;
  if(session?.access_token){
   accessToken=session.access_token;user=session.user??null;
   if(session.refresh_token)writeRefreshToken(localStorage,session.refresh_token);
   return true;
  }
 }
 if(window.TIKORA?.auth?.getAccessToken){
  const token=await window.TIKORA.auth.getAccessToken();
  if(token){accessToken=token;return true;}
 }
 const projectRef=new URL(config.supabaseUrl).hostname.split('.')[0];
 const current=readTikoraSession(localStorage,projectRef);
 if(current?.access_token){
  accessToken=current.access_token;user=current.user??null;
  if(current.refresh_token)writeRefreshToken(localStorage,current.refresh_token);
  return true;
 }
 return false;
}
function watchTikoraAuthChanges(){
 const restore=async()=>{
  accessToken=null;user=null;
  const adopted=await adoptTikoraSession();
  if(adopted)await bootstrap();
  else{clearRefreshToken(localStorage,sessionStorage);workspace=null;workspaces=[];renderLogin();}
 };
 window.addEventListener('tikora:account-changed',()=>{void restore();});
 window.addEventListener('storage',event=>{
  const projectRef=config?new URL(config.supabaseUrl).hostname.split('.')[0]:'';
  if(event.key==='tikora:active-account:v1'||event.key==='tikora:managed-accounts:v1'||
     event.key===`sb-${projectRef}-auth-token`||event.key?.startsWith(`sb-${projectRef}-auth-account-`)){
    void restore();
  }
 });
 const parentOrigin='https://tikora-frontend-v2-tgs5.onrender.com';
 if(window.parent!==window){
  window.addEventListener('message',event=>{
   if(event.source!==window.parent||event.origin!==parentOrigin)return;
   const message=event.data;
   if(message?.type==='TIKORA_LEAD_BROADCAST_AUTH'){
    const session=message.session;
    if(!session?.access_token||!session?.refresh_token||!session?.user?.id)return;
    accessToken=session.access_token;user=session.user;
    writeRefreshToken(localStorage,session.refresh_token);
    void bootstrap();
   }else if(message?.type==='TIKORA_LEAD_BROADCAST_SIGNED_OUT'){
    clearRefreshToken(localStorage,sessionStorage);
    accessToken=null;user=null;workspace=null;workspaces=[];renderLogin();
   }
  });
  window.parent.postMessage({type:'TIKORA_LEAD_BROADCAST_READY'},parentOrigin);
 }
}
async function init(){
 const response=await fetch('/api/config');config=await response.json();
 if(!config.configured)return renderSetup();
 watchTikoraAuthChanges();
 await adoptTikoraSession();
 await bootstrap();
}
init().catch(error=>{app.innerHTML=`<main class="center"><section class="setup-card"><h1>Service unavailable</h1><p class="muted">${escapeHtml(error.message)}</p></section></main>`;});
