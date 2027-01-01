# Operator Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One login and one menu for Daily Report and Naphtha Blending.

**Architecture:** A new static repo `TermXmaster` holds the login and menu. All apps are served from `https://xttoollss.github.io`, so they share the Supabase session in `localStorage`. Each app stays in its own repo.

**Tech Stack:** Plain HTML/JS, `@supabase/supabase-js@2.45.4` (ESM from jsdelivr), GitHub Pages, `node --test`.

**Spec:** `portal-design.md` (copy to `TermXmaster/docs/superpowers/specs/2027-01-01-portal-design.md`)

## Global Constraints
- Portal UI text is English.
- Shared account `operator`; a username without `@` gets `@daily-report.internal`.
- Supabase URL and anon key are copied from `Daily-Report-termX/config.js`. Never use `service_role`.
- Session key: `sb-oxbqkimzespayqmzecap-auth-token` (supabase-js default; do not set a custom `storageKey`).
- Paths are case-sensitive: `/TermXmaster/`, `/Daily-Report-termX/`, `/Blending/`.
- No new dependencies, no build step. FlowExpense and individual accounts are out of scope.
- The Blending gate is a screen lock only, not data security.

## Review Focus
1. Blending opened offline after an earlier login: it opens, with no redirect (Task 3).
2. Back button to Blending after logout: it redirects to the portal (Task 3).
3. Wrong password: the Supabase message shows and the menu stays hidden (Task 2).
4. No internet on the portal login: "Cannot connect" message, not a blank page (Task 2).
5. Daily Report update: Blending's offline cache `t3-v3` survives (Task 1).

## Before Task 1 (user)
- [ ] Create an empty public GitHub repo `xttoollss/TermXmaster`.
- [ ] Confirm that `Daily-Report-termX` and `Blending` are served from `https://xttoollss.github.io/...`. If not, stop: the shared session will not work.

---

### Task 1: Stop Daily Report deleting other apps' caches

**Files:** Modify `Daily-Report-termX/sw.js`; Create `Daily-Report-termX/test/sw.test.mjs`

**Interfaces:** Produces cache name `tdr-v7`.

- [ ] **Step 1: Write the failing test** `keeps caches of other apps`: run `sw.js` in `node:vm` with stub `self` and `caches` (keys `['tdr-v6','t3-v3','tdr-v7']`), fire `activate`, then `assert.deepEqual(deleted, ['tdr-v6'])`.
- [ ] **Step 2:** Run `node --test test/sw.test.mjs`. Expected: FAIL (`t3-v3` deleted).
- [ ] **Step 3:** In `sw.js` set `C='tdr-v7'` and delete only keys where `k.startsWith('tdr-')&&k!==C`.
- [ ] **Step 4:** Run the test. Expected: PASS.
- [ ] **Step 5:** `git add sw.js test/sw.test.mjs && git commit -m "fix: delete only own caches"`

### Task 2: Portal login and menu

**Files:** Create `TermXmaster/index.html`, `TermXmaster/app.js`, `TermXmaster/config.js`, `TermXmaster/style.css`, `TermXmaster/test/login.test.mjs`

**Interfaces:**
- Produces: `toEmail(user: string): string` exported from `TermXmaster/config.js`, next to `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
- Produces: the shared session key, and the URL `/TermXmaster/`.

- [ ] **Step 1: Write the failing test**
```js
assert.equal(toEmail(' Operator '), 'operator@daily-report.internal');
assert.equal(toEmail('a@b.com'), 'a@b.com');
```
- [ ] **Step 2:** Run `node --test test/login.test.mjs`. Expected: FAIL (module not found).
- [ ] **Step 3:** Write the files.
  - `index.html`: form `#auth` (`#user`, `#pass`, `#msg`), and `main#menu` with links `../Daily-Report-termX/` ("Daily Report") and `../Blending/` ("Naphtha Blending"), plus button `#out` ("Log out"). Both sections start `hidden`. Labels and `autocomplete` match the Daily Report form.
  - `app.js`: same flow as the auth block at the end of `Daily-Report-termX/app.js`: `getSession`, `signInWithPassword`, `signOut({scope:'local'})`, and the same "Cannot connect" message.
  - `style.css`: light/dark follows the phone setting.
- [ ] **Step 4:** Run the test. Expected: PASS.
- [ ] **Step 5:** Serve with `python3 -m http.server`. Check: wrong password shows an error and no menu; correct password shows the menu; reload stays logged in; Log out returns to the form; with the network blocked, "Cannot connect" shows.
- [ ] **Step 6:** Add the spec and plan under `docs/superpowers/`, commit `"feat: operator portal login and menu"`, push, and enable GitHub Pages (branch `main`, root).

### Task 3: Gate Blending behind the session

**Files:** Modify `Blending/index.html` (first script in `<head>`); Create `Blending/test/gate.test.mjs`

**Interfaces:** Consumes the session key and `/TermXmaster/` from Task 2.

- [ ] **Step 1: Write the failing test**: extract `<script id="gate">` from `index.html`, run it in `node:vm` with stub `localStorage`, `location.replace`, `addEventListener`.
  - no key: `replace` called with `'../TermXmaster/'`
  - key present: `replace` not called
  - key removed, then `pageshow` fired: `replace` called
- [ ] **Step 2:** Run `node --test test/gate.test.mjs`. Expected: FAIL (no gate script).
- [ ] **Step 3:** Add `<script id="gate">`: a function that calls `location.replace('../TermXmaster/')` when the key is missing; run it at once and on `pageshow`. No network call.
- [ ] **Step 4:** Run the test. Expected: PASS.
- [ ] **Step 5:** `git add index.html test/gate.test.mjs && git commit -m "feat: require portal login"`, then push.

## Final check (live site, on a phone)
- [ ] Logged out, open `/Blending/`: lands on the portal.
- [ ] Log in once: Daily Report and Blending both open without a second login.
- [ ] Airplane mode: Blending still opens.
- [ ] Log out, press Back: Blending does not stay open.
- [ ] Install the portal on the home screen and open both apps from it.
