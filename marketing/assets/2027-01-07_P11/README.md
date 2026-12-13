# P11 — Cine vede pozele? Doar tu.

**Publicare:** joi, 7 ianuarie 2027 · TikTok 19:00 · Instagram 19:30 · Facebook 20:00 (Europe/Bucharest)
**Stare în calendar:** `gata` (produs și verificat; urmează programarea)

## Fișiere

Fișierele media sunt în repo-ul `memories-media`, dosarul `2027-01-07_P11/` (vezi `marketing/assets/README.md`).

| Platformă | Video | Copertă |
| --- | --- | --- |
| TikTok | `P11_tiktok.mp4` | `P11_tiktok_coperta.jpg` |
| Instagram (Reel) | `P11_reel.mp4` | `P11_reel_coperta.jpg` |
| Facebook (Reel) | `P11_fb.mp4` | `P11_fb_coperta.jpg` |

**Specificații:**
- 1080×1920, 9:16, 30 fps, H.264 High, 19,0 s.
- Pista audio AAC e **goală**; sunetul se adaugă la publicare.
- Fără filigran.

Video-ul nu are cod QR. Fișierele diferă doar prin rândul de final („LINK ÎN BIO” / „LINK ÎN DESCRIERE”). Cele trei coperte sunt identice.

Sursa: `marketing/tools/media/p11/` (`scena.html` + `render.mjs`), aceleași dependențe ca la P01 (fără `qrcode`).

## Faptele, verificate în aplicație

| Fapt | Ce spune video-ul | Unde e în aplicație |
| --- | --- | --- |
| F11 | „Pozele invitaților ajung doar la tine, organizatorul.” / „Invitații nu văd pozele celorlalți.” | `guest.privacyWho`: „…sunt văzute doar de organizatorul evenimentului. Ceilalți invitați nu le pot vedea.” |
| F12 | „Ștergem automat locația GPS din poze. Înainte ca pozele să ajungă la tine.” | `guest.privacyLocation`; worker-ul (`apps/worker/src/media/sanitize.ts`) șterge cu ExifTool metadatele de locație din poze și din video |
| F13 | „Găzduit în Uniunea Europeană.” | `guest.privacyProcessors` |
| F14 | „Se șterg automat la finalul perioadei alese de tine.” + emailurile cu 30 de zile, 7 zile și o zi înainte | `retention.current`, `retention.notices` |

Ecranele invitatului sunt desenate după pagina reală de încărcare (`apps/web/app/e/[token]/page.tsx`, `UploadClient`, `FileRow`, `UploadSummary`), derulată sub cartonaș: „FIȘIERELE TALE” cu polaroidurile (bifa verde, „Încărcat”, eticheta „MOV” pe filmare), „Mulțumim, Maria!” / „Mulțumim, Andrei!” cu „✓ N fișiere încărcate”, secțiunea „Cum folosim datele tale”, deschisă, cu textul exact din aplicație, și butonul „+ Alege poze și video”. Numele, fișierele și coordonatele sunt fictive. **Refăcute pe 2026-12-13** pe noul design (prima versiune arăta lista de fișiere de dinainte).

## Schimbări față de script

- **„Șters automat la data aleasă de tine” → „Se șterg automat la finalul perioadei alese de tine.”** În aplicație nu alegi o dată, ci perioada de păstrare (1, 3 sau 6 luni), din care rezultă data. Am corectat la fel și descrierile din calendar.
- **Ștampila „DOAR TU”** se pune peste o foaie de contact cu 12 fișiere de la invitați, cum cerea scriptul. Sub ea apare explicația: „…doar la tine, organizatorul.”
- **„Ecranul invitatului, doar cu propriile fișiere”** e arătat pe **două telefoane**, al Mariei și al lui Andrei: fiecare vede doar ce a trimis el (2 și 3 fișiere diferite).

## Cadrele

| Timp | Cadru |
| --- | --- |
| 0,0–6,0 s | Un mesaj primit: „IOANA · ACUM” / „Și cine îmi vede pozele?” (vizibil din primul cadru). De la 0,9 s apare foaia de contact (#0141–#0152); la 2,0 s cade ștampila „DOAR TU”; de la 3,1 s: „Pozele invitaților ajung doar la tine, organizatorul.” |
| 6,0–10,0 s | „Invitații nu văd pozele celorlalți.” Două telefoane, „TELEFONUL MARIEI” și „TELEFONUL LUI ANDREI”, fiecare cu polaroidurile lui (2 și 3 fișiere diferite) și „Mulțumim, Maria!” / „Mulțumim, Andrei!”; la 7,7 s se deschide „Cum folosim datele tale” pe ambele, iar pagina derulează cât să se vadă tot textul, cu „Ceilalți invitați nu le pot vedea.” evidențiat |
| 10,0–14,0 s | „Ștergem automat locația GPS din poze.” / „Înainte ca pozele să ajungă la tine.” O poză cu metadatele ei: la 11,6 s rândul LOCAȚIE e tăiat, pinul e barat, apare „eliminată automat” |
| 14,0–16,8 s | „Găzduit în Uniunea Europeană.” (cerc de stele, desenat cu cerneală) · „Se șterg automat la finalul perioadei alese de tine.” · „Primești emailuri de avertizare cu 30 de zile, 7 zile și o zi înainte, ca să ai timp să descarci tot.” |
| 16,8–19,0 s | Logo, `memories.avify.ro`, LINK ÎN BIO / DESCRIERE, recapitulare: „Doar tu vezi galeria. / Fără locația GPS în fișiere. / Găzduit în UE, șters la timp.” |

## Texte de publicat

**Hook pentru voce** (opțional, dacă proprietarul înregistrează): „Cine vede pozele invitaților tăi? Doar tu.”

### TikTok

```
Pozele le vezi doar tu. Atât de simplu 🔒 #nunta2027 #mireasa #weddingtok #nuntaromaneasca #PozeleInvitatilor
```

### Instagram

```
«Și cine îmi vede pozele?» Doar tu.

• Invitații nu văd pozele celorlalți.
• Ștergem automat locația GPS din fișiere.
• Totul e găzduit în Uniunea Europeană.
• Fișierele se șterg automat la finalul perioadei alese de tine, iar înainte primești emailuri de avertizare.

Vrei să le dai și altora pozele? Descarci arhiva și o trimiți cui vrei.

#nunta #nunta2027 #mireasa #organizarenunta #nuntaromaneasca #logodna #PozeleInvitatilor #MemoriesRO
```

### Facebook

```
«Și cine îmi vede pozele?» Doar tu. Invitații nu văd pozele celorlalți, locația GPS se șterge automat, totul e găzduit în UE și se șterge la finalul perioadei alese de tine.

Detalii: https://memories.avify.ro/?utm_source=facebook&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p11

#nunta2027 #PozeleInvitatilor
```

Linkuri UTM pentru bio, în ziua postării:

- TikTok: `https://memories.avify.ro/?utm_source=tiktok&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p11`
- Instagram: `https://memories.avify.ro/?utm_source=instagram&utm_medium=social&utm_campaign=q1-2027-lansare&utm_content=p11`

## La publicare

1. Încarcă video-ul platformei.
2. **Sunetul** se adaugă în aplicație, din TikTok Commercial Music Library / Meta Sound Collection:
   - calm, cu un accent percutant la ștampilă (2,0 s) și câte un beat la fiecare cadru (6,0 / 10,0 / 14,0 / 16,8 s);
   - sau vocea proprietarului, cu hook-ul de mai sus.
3. Coperta: `P11_*_coperta.jpg`: mesajul și ștampila, în zona sigură 4:5.
4. Lipește descrierea. Pe Instagram, activează „Partajează și în feed”.
5. Eticheta AI **nu** e necesară: grafică desenată.
6. Programează, apoi trece în `calendar.json` `url_publicare` și starea `programat` / `publicat`.
7. **Comentarii despre confidențialitate** (GDPR, „cine mai are acces?”, „unde sunt serverele?”): răspunde doar cu textele din `07` §1. Întrebările juridice concrete merg la proprietar (`06`, „Agentul NU poate”, punctul 6).

## Controlul calității (`06` §4)

**Conținut**
- [x] Afirmațiile sunt F11, F12, F13, F14 și F30 (polaroidurile și mulțumirea, doar în imagine), fiecare verificată în textele aplicației (tabelul de mai sus).
- [x] „Data aleasă” corectat în „finalul perioadei alese”, și în descrieri.
- [x] Textele de pe ecranele invitatului sunt cele din `ro.ts`.
- [x] Nume, fișiere și coordonate fictive; fără persoane.
- [x] Nicio promisiune din `01` §5: nu sugerează un album comun pentru invitați (descrierea Instagram dă formularea recomandată: „Descarci arhiva și o trimiți cui vrei”).
- [x] Nicio afirmație de securitate în plus față de textele aplicației (fără „criptat”, „100% sigur” sau certificări). Fără prețuri, fără coduri de reducere.
- [x] `{{LINK}}` e înlocuit pe Facebook.

**Limbă**
- [x] Diacritice cu virgulă; fonturile încarcă latin-ext (verificat în script).

**Vizual și sunet**
- [x] Paleta și fonturile brandului. Un singur accent pe cadru:
  - ștampila „DOAR TU”;
  - „Ceilalți invitați nu le pot vedea.” pe telefoane;
  - „eliminată automat”;
  - punctul din logo la final.
  - Cadrul cu UE și ștergerea nu are accent.
- [x] Textul stă în zona sigură:
  - hook-ul între y 246 și 530;
  - nimic important sub y 1430 (etichetele telefoanelor);
  - x între 80 și 1000.
- [x] Textul din telefoane se citește întreg (nu e acoperit de bara cu butonul).
- [x] Video-ul nu are voce, iar tot mesajul e scris pe ecran.
- [ ] **Sunetul se adaugă la publicare**, din biblioteca comercială.
- [x] Fără persoane, fără filigran, fără conținut generat cu AI.

**Publicare**
- [x] Descrieri, hashtaguri (TikTok 5, Instagram 8, Facebook 2) și link UTM pe platformă.
- [x] Coperte pregătite.
- [ ] Ora și linkul din bio se setează la programare.
