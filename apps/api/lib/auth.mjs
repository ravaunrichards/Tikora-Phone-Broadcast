export function bearerToken(header='') {
  const match=/^Bearer\s+(.+)$/i.exec(String(header).trim());
  return match?.[1] ?? null;
}
export function supabaseConfigured(env=process.env) {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_PUBLISHABLE_KEY);
}
export async function verifySupabaseUser(token, env=process.env) {
  if (!supabaseConfigured(env)) throw Object.assign(new Error('Supabase is not configured.'),{status:503});
  const response=await fetch(`${env.SUPABASE_URL.replace(/\/$/,'')}/auth/v1/user`,{
    headers:{apikey:env.SUPABASE_PUBLISHABLE_KEY,Authorization:`Bearer ${token}`}
  });
  const body=await response.json().catch(()=>({}));
  if(!response.ok || !body.id) throw Object.assign(new Error('Your TIKORA session is invalid or expired.'),{status:401});
  return body;
}
