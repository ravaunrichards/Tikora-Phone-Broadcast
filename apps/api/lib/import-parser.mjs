import { cleanText, normalizePhone, validateContact } from './validation.mjs';

const aliases = new Map([
  ['phone','phone'],['telephone','phone'],['phone_number','phone'],['phone number','phone'],
  ['company','company'],['business','company'],['company_name','company'],
  ['city','city'],['st','region'],['state','region'],['region','region'],
  ['zip','postal_code'],['zipcode','postal_code'],['postal_code','postal_code'],['postal code','postal_code'],
  ['contactname','full_name'],['contact_name','full_name'],['name','full_name'],['full_name','full_name'],
  ['email','email'],['email_address','email'],
  ['sicdescription','sic_description'],['sic_description','sic_description'],
  ['siccode','sic_code'],['sic_code','sic_code'],
  ['country','country_iso2'],['country_code','country_iso2'],['country_iso2','country_iso2']
]);

export function detectDelimiter(text) {
  const first = String(text ?? '').split(/\r?\n/, 1)[0] ?? '';
  return (first.match(/\t/g) ?? []).length > (first.match(/,/g) ?? []).length ? '\t' : ',';
}
function parseRows(text, delimiter) {
  const rows=[]; let row=[]; let cell=''; let quoted=false;
  for (let i=0;i<text.length;i++) {
    const ch=text[i];
    if (quoted) {
      if (ch === '"' && text[i+1] === '"') { cell+='"'; i++; }
      else if (ch === '"') quoted=false;
      else cell+=ch;
    } else if (ch === '"' && cell.length===0) quoted=true;
    else if (ch===delimiter) { row.push(cell); cell=''; }
    else if (ch==='\n' || ch==='\r') {
      if (ch==='\r' && text[i+1]==='\n') i++;
      row.push(cell); if (row.some(v=>v.trim())) rows.push(row); row=[]; cell='';
    } else cell+=ch;
  }
  if (quoted) throw new Error('The import contains an unclosed quoted field.');
  row.push(cell); if (row.some(v=>v.trim())) rows.push(row);
  return rows;
}
export function parseLeadFile(rawText) {
  const text=String(rawText ?? '').replace(/^\uFEFF/,'');
  if (!text.trim()) throw new Error('The import file is empty.');
  if (text.length>2_000_000) throw new Error('Import is limited to 2 MB in this initial release.');
  const delimiter=detectDelimiter(text), rows=parseRows(text,delimiter);
  if (rows.length<2) throw new Error('The file must have a header and at least one data row.');
  if (rows.length>5001) throw new Error('Import preview is limited to 5,000 rows.');
  const headers=rows[0].map((v,i)=>v.trim() || `unmapped_column_${i+1}`);
  const normalized=headers.map(v=>v.toLowerCase().replace(/[ -]+/g,'_'));
  if (!normalized.some(v=>aliases.get(v)==='phone')) throw new Error('A Phone column is required.');
  const accepted=[], rejected=[], seen=new Set();
  for(let i=1;i<rows.length;i++){
    const source=rows[i], record={}, custom={};
    for(let c=0;c<headers.length;c++){
      const key=normalized[c], value=source[c]??'', target=aliases.get(key);
      if(target) record[target]=value;
      else if(value.trim()) custom[headers[c]]=cleanText(value,500);
    }
    const validation=validateContact({...record,custom_fields:custom});
    const errors=[...validation.errors], digits=normalizePhone(record.phone);
    if(digits && seen.has(digits)) errors.push('Duplicate phone number in this import file.');
    if(digits) seen.add(digits);
    if(errors.length) rejected.push({row:i+1,phone:cleanText(record.phone,64),errors});
    else accepted.push({...validation.value,source_row:i+1,import_warnings:validation.value.phone_e164?[]:['No international +country calling code supplied; country and E.164 format were not guessed.']});
  }
  return {
    delimiter:delimiter==='\t'?'tab':'comma',headers,
    mappedColumns:headers.filter(h=>aliases.has(h.toLowerCase().replace(/[ -]+/g,'_'))),
    unmappedColumns:headers.filter(h=>!aliases.has(h.toLowerCase().replace(/[ -]+/g,'_'))),
    totalRows:rows.length-1,acceptedCount:accepted.length,rejectedCount:rejected.length,
    validRows:accepted,rejectedRows:rejected,
    warnings:[
      'Imported numbers do not imply consent. No imported contact is voice-eligible until explicit consent evidence is recorded.',
      'The vendor guide lists 15 columns but its supplied sample header has 12. Unknown/Undefined columns are retained as custom fields.'
    ]
  };
}
