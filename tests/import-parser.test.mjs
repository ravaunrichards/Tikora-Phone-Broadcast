import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLeadFile, detectDelimiter } from '../apps/api/lib/import-parser.mjs';

test('detects tab-separated legacy lists',()=>assert.equal(detectDelimiter('Phone\tCompany\tCity'),'\t'));
test('maps known legacy columns and preserves unknown columns',()=>{
 const input=['PHONE\tCOMPANY\tCITY\tST\tZIP\tCONTACTNAME\tSICDESCRIPTION\tSICCODE\tDATEDIALED\tACTION\tRECORDEDMESSAGE\tCALLLOG\tUndefined1','+18765550123\tExample Co\tKingston\tSt Andrew\t00000\tAlex\tServices\t1234\t\t\t\t\tlegacy'].join('\n');
 const r=parseLeadFile(input);assert.equal(r.acceptedCount,1);assert.equal(r.validRows[0].company,'Example Co');assert.equal(r.validRows[0].custom_fields.Undefined1,'legacy');assert.equal(r.validRows[0].phone_e164,'+18765550123');
});
test('rejects short phone numbers and within-file duplicates',()=>{
 const r=parseLeadFile(['Phone,Company','123,Short','+18765550123,First','+1 (876) 555-0123,Duplicate'].join('\n'));
 assert.equal(r.acceptedCount,1);assert.equal(r.rejectedCount,2);assert.match(r.rejectedRows[1].errors.join(' '),/Duplicate/);
});
test('supports quoted comma and escaped quote characters',()=>{
 const r=parseLeadFile('Phone,Company,ContactName\n+18765550123,"A, B & C","Alex ""AJ"" Smith"');
 assert.equal(r.validRows[0].company,'A, B & C');assert.equal(r.validRows[0].full_name,'Alex "AJ" Smith');
});
test('fails closed on broken quotes, missing phone header and oversized files',()=>{
 assert.throws(()=>parseLeadFile('Phone,Company\n+18765550123,"broken'),/unclosed quoted field/);
 assert.throws(()=>parseLeadFile('Company,City\nAcme,Kingston'),/Phone column/);
 assert.throws(()=>parseLeadFile('Phone,Company\n'+'x'.repeat(2_000_001)),/2 MB/);
});
