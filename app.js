import { SUPABASE_URL, SUPABASE_ANON_KEY, SESSION_KEY, toEmail } from './config.js';

const $ = q => document.querySelector(q);
const OFFLINE = 'Cannot connect. Check your internet connection and reload the page.';
const show = menu => { $('#auth').hidden = menu; $('#menu').hidden = !menu; };
const loggedIn = () => !!localStorage.getItem(SESSION_KEY);
let auth;

$('#out').onclick = async () => {
  // On weak signal signOut can hang or fail and keep the session, so always clear it from this phone.
  await Promise.race([auth?.signOut({ scope: 'local' }), new Promise(done => setTimeout(done, 3000))]);
  localStorage.removeItem(SESSION_KEY);
  location.reload();
};

// A token refresh on weak signal takes over 30 seconds. Do not wait for it to show the menu.
if (loggedIn()) show(true);
try {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  // No custom storageKey: Daily Report and Blending read the default session key.
  ({ auth } = createClient(SUPABASE_URL, SUPABASE_ANON_KEY));
  $('#auth').onsubmit = async e => {
    e.preventDefault();
    $('#msg').textContent = '';
    const { error } = await auth.signInWithPassword({ email: toEmail($('#user').value), password: $('#pass').value });
    if (error) $('#msg').textContent = error.name === 'AuthRetryableFetchError' ? OFFLINE : error.message;
    else show(true);
  };
  // getSession removes the saved session if Supabase rejects it, and keeps it on a network error.
  await auth.getSession();
  show(loggedIn());
} catch (e) {
  console.error(e);
  show(loggedIn());
  $('#msg').textContent = OFFLINE;
}
