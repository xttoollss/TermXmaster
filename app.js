import { SUPABASE_URL, SUPABASE_ANON_KEY, SESSION_KEY, toEmail } from './config.js';

const $ = q => document.querySelector(q);
const OFFLINE = 'Cannot connect. Check your internet connection and reload the page.';
const show = menu => { $('#auth').hidden = menu; $('#menu').hidden = !menu; };
const loggedIn = () => !!localStorage.getItem(SESSION_KEY);
let auth;

// The open state lives in the address, so Back and the "Menu" links return to an open mind map.
const setOpen = open => {
  $('#hub').setAttribute('aria-expanded', open);
  $('#nodes').inert = !open;
  history.replaceState(null, '', open ? '#open' : location.pathname);
};
setOpen(location.hash === '#open');
$('#hub').onclick = () => setOpen($('#nodes').inert);

const tick = () => {
  const now = new Date();
  $('#clock b').textContent = now.toTimeString().slice(0, 5);
  $('#clock span').textContent = now.toLocaleDateString('en-GB', { weekday: 'long' }) + ' · ' + now.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
};
tick();
setInterval(tick, 5000);

let noteTimer;
$('#nodes').onclick = e => {
  const soon = e.target.closest('.soon');
  if (!soon) return;
  $('#note').textContent = soon.querySelector('span').textContent + ' is coming soon';
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => { $('#note').textContent = ''; }, 2500);
};

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(console.error);
  // Stores the other apps on the phone now. Blending then opens offline even if it was never opened before.
  // Daily Report still needs internet, but shows its own message and Menu link, not a browser error.
  for (const app of ['Blending', 'Daily-Report-termX', 'Routine-Checklist', 'Shift-Calendar']) navigator.serviceWorker.register(`../${app}/sw.js`).catch(console.error);
}

$('#out').onclick = async () => {
  // On weak signal signOut can hang or fail and keep the session, so always clear it from this phone.
  await Promise.race([auth?.signOut({ scope: 'local' }), new Promise(done => setTimeout(done, 3000))]);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem('shift1'); // the roster copy of Shift Calendar, only for members
  setOpen(false);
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
