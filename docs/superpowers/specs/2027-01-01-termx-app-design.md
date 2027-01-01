# TermX as an installable app, with a mind map menu

Approved by the user in chat ("Mula").

## Why
The portal cannot be installed on the home screen: it has no manifest and no icon. Operators should need one icon per shift, also without internet.

## Design
1. **Menu:** the portal opens with the TermX logo only, with a slow neon pulse and "Tap to open". A tap draws lines from the logo and sends out 8 boxes, clockwise, in under 1 second. A second tap sends them back. Boxes are tappable while they move. With reduced motion set on the phone, there is no animation.
2. **Boxes:** Daily Report and Naphtha Blending work. Dashboard, Inject TBC Calculation, Documentation, Settings, Routine Checklist and Inventory Report are dimmed, say "Soon" and cannot be tapped. "Log out" is always visible below.
3. **Login:** same flow, same dark blue look and logo.
4. **Install:** name "TermX", full screen, the user's logo as icon. All three apps stay inside the TermX window.
5. **Offline:** after one login, the TermX menu and Blending open without internet, even if Blending was never opened before.
6. **"Menu" link** in Blending and Daily Report. It returns to the open mind map.
7. **Opening logo** for about 1 second in Blending and Daily Report. A tap skips it. Logged out, Blending goes to the portal with no logo.

## Approaches
- **A (chosen):** TermX manifest covers the whole site, so every app is full screen. Needs a Menu link in the two apps.
- **B:** the other apps open with a browser bar. No change to them, but on iPhone login and offline storage may not be shared.
- **C:** move Blending into the portal. Rejected: apps stay in their own repos.

## Not included
The six "Soon" apps, offline login, an offline guarantee for Daily Report, an in-page Install button. Icons of Blending and Daily Report do not change.
