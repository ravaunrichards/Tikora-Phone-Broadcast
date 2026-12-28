import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePhone, validPhoneDigits, validUuid, slugify, validateContact } from '../apps/api/lib/validation.mjs';
test('does not guess country codes when normalizing presentation',()=>{
 assert.equal(normalizePhone('+1 (876) 555-0123'),'18765550123');
 const r=validateContact({phone:'876-555-0123',country_iso2:'JM'});assert.equal(r.valid,true);assert.equal(r.value.phone_e164,null);
});
test('recognizes an explicit international number',()=>{
 const r=validateContact({phone:'+18765550123'});assert.equal(r.value.phone_e164,'+18765550123');
});
test('validates range, country, and email',()=>{
 assert.equal(validPhoneDigits('123456'),false);assert.equal(validPhoneDigits('1234567890123456'),false);
 assert.equal(validateContact({phone:'123456',email:'bad'}).valid,false);
});
test('validates UUID and creates safe slugs',()=>{
 assert.equal(validUuid('6b62c7b7-0b11-4d41-89b4-4c3a4a22fd13'),true);
 assert.equal(validUuid('nope'),false);assert.equal(slugify('Jamaica Lead & Broadcast'),'jamaica-lead-broadcast');
});
