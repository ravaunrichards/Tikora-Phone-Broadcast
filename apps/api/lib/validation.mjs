export const cleanText = (value, max = 500) => {
  if (value === null || value === undefined) return null;
  const out = String(value).trim();
  return out ? out.slice(0, max) : null;
};
export const normalizePhone = value => String(value ?? '').replace(/[^0-9]/g, '');
export const validPhoneDigits = value => /^[0-9]{7,15}$/.test(String(value ?? ''));
export const validUuid = value => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value ?? ''));
export const slugify = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0,48);
export function validateContact(input = {}) {
  const phone = cleanText(input.phone, 64);
  const digits = normalizePhone(phone);
  const country = cleanText(input.country_iso2, 2)?.toUpperCase() ?? null;
  const email = cleanText(input.email, 254)?.toLowerCase() ?? null;
  const errors = [];
  if (!phone) errors.push('Phone number is required.');
  if (!validPhoneDigits(digits)) errors.push('Phone number must contain 7 to 15 digits.');
  if (country && !/^[A-Z]{2}$/.test(country)) errors.push('Country must be a two-letter ISO country code.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Email address is invalid.');
  const international = phone?.replace(/[\s().-]/g, '');
  return {
    valid: errors.length === 0,
    errors,
    value: {
      full_name: cleanText(input.full_name, 160),
      company: cleanText(input.company, 200),
      phone,
      phone_normalized: digits,
      phone_e164: /^\+[1-9][0-9]{7,14}$/.test(international ?? '') ? international : null,
      country_iso2: country,
      email,
      city: cleanText(input.city, 100),
      region: cleanText(input.region, 100),
      postal_code: cleanText(input.postal_code, 24),
      sic_description: cleanText(input.sic_description, 240),
      sic_code: cleanText(input.sic_code, 32),
      custom_fields: input.custom_fields && typeof input.custom_fields === 'object' && !Array.isArray(input.custom_fields) ? input.custom_fields : {}
    }
  };
}
