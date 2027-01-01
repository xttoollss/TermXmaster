# Design ringkas: Portal operator

## Tujuan
Semua operator login dengan satu cara, kemudian buka Daily Report dan Naphtha Blending dari satu menu.

## Pendekatan
- **A (dipilih):** portal berasingan, app kekal dalam repo sendiri. Perubahan paling sedikit.
- **B:** gabung semua dalam satu repo. Satu deploy, tetapi kena pindah kod dan gabung setup offline.

## Design
1. Repo baru `TermXmaster`: skrin login, menu dua butang (Daily Report, Naphtha Blending), butang logout. UI English.
2. Login guna projek Supabase Daily Report, akaun kongsi `operator`.
3. Blending: jika tiada sesi login, pergi ke portal. Semakan baca sesi tersimpan, jadi jalan masa offline.
4. Daily Report: login sedia ada berkongsi sesi, jadi tidak minta login kali kedua. Logout di mana-mana akan logout semua.
5. Baiki `sw.js` Daily Report: sekarang ia padam semua cache di domain sama, termasuk cache offline app lain. Ia patut padam cache `tdr-` sahaja.

## Andaian
Ketiga-tiga app dihoskan di GitHub Pages bawah `xttoollss.github.io`.

## Had
- Login pada Blending hanya menghalang skrin. Kod repo public tetap boleh dibaca.
- Belum diuji: app yang dipasang pada home screen bila berpindah dari portal ke app lain.

## Tidak termasuk
FlowExpense, akaun individu, gabungan kod.
