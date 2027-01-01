// Supabase browser configuration.
// Replace these two values with your Supabase project settings.
// Use the public anon/publishable key only. NEVER use service_role here.
export const SUPABASE_URL = "https://oxbqkimzespayqmzecap.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_ZHR4Q4Av3ygeCFkw82afAQ_LsUXVBHh";
// supabase-js default key. Daily Report and Blending read the same one.
export const SESSION_KEY = "sb-oxbqkimzespayqmzecap-auth-token";
// Supabase needs an email, so "operator" becomes operator@daily-report.internal. A full email also works.
export const toEmail = user => { const u = user.trim().toLowerCase(); return u.includes('@') ? u : u + '@daily-report.internal'; };
