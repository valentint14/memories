# Materialele postărilor

Aici stau doar **fișele de publicare** (`AAAA-LL-ZZ_Pxx/README.md`): texte, linkuri, text alternativ, controlul calității.

**Fișierele media** (video `.mp4`, coperți și slide-uri `.jpg`, `.png`, PDF-uri) stau în repo-ul privat
`memories-media`, prin Git LFS, în dosare cu același nume (`memories-media/AAAA-LL-ZZ_Pxx/`). Nu se
urcă în acest repo: `.gitignore` le exclude din `marketing/assets/`.

Fluxul pentru o postare nouă:

1. Randează cu uneltele din `marketing/tools/media/pxx/` (`--out marketing/assets/AAAA-LL-ZZ_Pxx`).
   Fișierele rezultate rămân local, ignorate de Git.
2. Scrie fișa de publicare `README.md` în același dosar și actualizează `calendar.json`
   (`materiale_produse.dosar` = `memories-media/AAAA-LL-ZZ_Pxx/`).
3. Copiază fișierele media în `memories-media/AAAA-LL-ZZ_Pxx/` și urcă-le acolo (LFS).
4. Urcă aici fișa, calendarul și sursele.

Toate materialele se pot regenera din sursele HTML (randarea e reproductibilă).
