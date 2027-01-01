import { SUPABASE_URL, SUPABASE_ANON_KEY, toEmail } from './config.js';

const $ = q => document.querySelector(q);
const OFFLINE = 'Cannot connect. Check your internet connection and reload the page.';
const show = loggedIn => { $('#auth').hidden = loggedIn; $('#menu').hidden = !loggedIn; };

try {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  // No custom storageKey: Daily Report and Blending read the default session key.
  const { auth } = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  $('#auth').onsubmit = async e => {
    e.preventDefault();
    $('#msg').textContent = '';
    const { error } = await auth.signInWithPassword({ email: toEmail($('#user').value), password: $('#pass').value });
    if (error) $('#msg').textContent = error.name === 'AuthRetryableFetchError' ? OFFLINE : error.message;
    else show(true);
  };
  $('#out').onclick = async () => { await auth.signOut({ scope: 'local' }); location.reload(); };
  const { data: { session } } = await auth.getSession();
  show(!!session);
} catch (e) {
  console.error(e);
  show(false);
  $('#msg').textContent = OFFLINE;
}
