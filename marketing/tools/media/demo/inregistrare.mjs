#!/usr/bin/env node
/**
 * Înregistrează interfața reală pentru video-ul de prezentare (apps/web/public/demo): organizatorul
 * creează evenimentul, intră cu codul, alege păstrarea, plătește (Stripe fals), își face cartonașul,
 * invitatul încarcă pozele de pe telefon, iar organizatorul le vede live, le răsfoiește și le
 * descarcă. Fiecare scenă devine un clip MP4 la 30 fps (CDP screencast, cadre JPEG cu marcaj de timp),
 * plus câteva imagini statice pentru compoziție.
 *
 * Rulează pe stiva locală (Supabase, worker, serverul Stripe fals și aplicația web), cu variabilele
 * din scripts/ci-env.mjs. Aplicația pornește cu APP_URL=https://memories.avify.ro, ca linkurile
 * afișate să fie cele reale. Vezi README.md.
 *
 *   node marketing/tools/media/demo/inregistrare.mjs --site http://localhost:3100 --poze <dir> --out <dir>
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const web = createRequire(join(REPO, "apps/web/package.json"));
const { chromium, devices } = web("@playwright/test");
const { createClient } = web("@supabase/supabase-js");
const Stripe = web("stripe");
const QRCode = web("qrcode");

const arg = (nume, implicit) => {
  const i = process.argv.indexOf("--" + nume);
  return i === -1 ? implicit : process.argv[i + 1];
};
const SITE = arg("site", "http://localhost:3100");
const POZE = resolve(arg("poze", "poze"));
const OUT = resolve(arg("out", "clipuri"));
const STRIPE_FALS = arg("stripe", "http://127.0.0.1:12111");
const env = (n) => {
  const v = process.env[n];
  if (!v) throw new Error(`Lipsește ${n} (node scripts/ci-env.mjs --write, apoi source)`);
  return v;
};

const EMAIL = "ana.popescu@example.com";
const EVENIMENT = "Nunta Ana și Mihai";
const DATA = "12062027";
const ACASA = "https://memories.avify.ro";
// Desktop: 1280×800 CSS, cadre 1920×1200. Telefon: 390×844 CSS, cadre 780×1688.
const DESKTOP = { width: 1280, height: 800, dpr: 1.5 };
const TELEFON = { width: 390, height: 844, dpr: 2 };

const db = createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const pauza = (ms) => new Promise((r) => setTimeout(r, ms));
const sigur = async (r) => {
  const { data, error } = await r;
  if (error) throw new Error(error.message);
  return data;
};

// ─── Datele: prețurile de pe site și un organizator curat ─────────────────────────────────────────

/** Opțiunile și prețul de pe site (marketing/01-analiza-produs.md §4): 199 / 248 / 298 lei. */
async function preturi() {
  const dorite = [
    { months: 1, surcharge_minor: 0 },
    { months: 3, surcharge_minor: 4900 },
    { months: 6, surcharge_minor: 9900 },
  ];
  const existente = await sigur(db.from("retention_options").select("id, months"));
  for (const o of existente) {
    if (!dorite.some((d) => d.months === o.months)) await sigur(db.from("retention_options").update({ active: false }).eq("id", o.id));
  }
  const ids = {};
  for (const d of dorite) {
    const gasit = existente.find((o) => o.months === d.months);
    const rand = gasit
      ? await sigur(db.from("retention_options").update({ ...d, active: true }).eq("id", gasit.id).select("id").single())
      : await sigur(db.from("retention_options").insert({ ...d, active: true }).select("id").single());
    ids[d.months] = rand.id;
  }
  await sigur(db.from("packages").update({ price_minor: 19900, retention_option_id: ids[1] }).eq("code", "complete"));
}

/** Șterge evenimentele și contul organizatorului demonstrativ de la o rulare anterioară. */
async function curata() {
  const vechi = await sigur(db.from("events").select("id").eq("organizer_email", EMAIL));
  for (const e of vechi) await sigur(db.from("events").delete().eq("id", e.id));
  const { data } = await db.auth.admin.listUsers({ perPage: 1000 });
  for (const u of data?.users ?? []) if (u.email === EMAIL) await db.auth.admin.deleteUser(u.id);
}

async function codDinEmail(de) {
  const mail = env("MAILPIT_URL");
  for (let i = 0; i < 60; i++) {
    const r = await (await fetch(`${mail}/api/v1/search?query=${encodeURIComponent(`to:"${EMAIL}"`)}`)).json();
    const m = r.messages.find((x) => new Date(x.Created) >= de);
    const cod = m && /\b(\d{6})\b/.exec(m.Subject)?.[1];
    if (cod) return cod;
    await pauza(500);
  }
  throw new Error("Nu a sosit emailul cu codul");
}

/** Încarcă o poză ca un invitat real (sesiune, rezervare, upload), ca în testele e2e. */
async function incarcaCaInvitat(token, fisier, nume) {
  const sesiune = await sigur(db.rpc("start_guest_session", { p_token: token, p_ip_hash: randomUUID(), p_display_name: nume }));
  const corp = readFileSync(join(POZE, fisier));
  const [rez] = await sigur(db.rpc("reserve_upload", { p_session_id: sesiune, p_token: token, p_filename: fisier, p_mime: "image/jpeg", p_bytes: corp.length }));
  await sigur(db.storage.from("incoming").upload(rez.path, corp, { contentType: "image/jpeg" }));
  return rez.media_id;
}

async function asteaptaProcesarea(eventId, cate, timeout = 120_000) {
  const limita = Date.now() + timeout;
  while (Date.now() < limita) {
    const rows = await sigur(db.from("media_items").select("status").eq("event_id", eventId));
    if (rows.length >= cate && rows.every((m) => m.status === "ready")) return;
    await pauza(1000);
  }
  throw new Error("Worker-ul nu a procesat pozele (pornește apps/worker)");
}

// ─── Browserul: cursor vizibil, mișcări line, înregistrare ───────────────────────────────────────

/** Cursorul și cercul de la apăsare, adăugate după hidratare (în afara arborelui React). */
const CURSOR = `(() => {
  const telefon = matchMedia("(pointer: coarse)").matches;
  const pune = () => {
    if (document.getElementById("demo-cursor")) return;
    const c = document.createElement("div");
    c.id = "demo-cursor";
    c.innerHTML = telefon ? "" : '<svg width="30" height="30" viewBox="0 0 28 28"><path d="M5 3 L5 22 L10 17.5 L13.6 25.4 L17 23.9 L13.5 16.2 L20.2 16.2 Z" fill="#1b1a17" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg>';
    const p = JSON.parse(sessionStorage.getItem("demo-cursor") || "[-100,-100]");
    c.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform:translate(" + (p[0] - 5) + "px," + (p[1] - 3) + "px)";
    document.documentElement.appendChild(c);
    const st = document.createElement("style");
    st.textContent = "@keyframes demo-apasa{from{opacity:.55;transform:translate(-50%,-50%) scale(.3)}to{opacity:0;transform:translate(-50%,-50%) scale(1)}}";
    document.documentElement.appendChild(st);
  };
  const muta = (x, y) => {
    sessionStorage.setItem("demo-cursor", JSON.stringify([x, y]));
    const c = document.getElementById("demo-cursor");
    if (c) c.style.transform = "translate(" + (x - 5) + "px," + (y - 3) + "px)";
  };
  addEventListener("mousemove", (e) => muta(e.clientX, e.clientY), true);
  addEventListener("pointerdown", (e) => {
    const r = document.createElement("div");
    r.style.cssText = "position:fixed;z-index:2147483646;pointer-events:none;width:56px;height:56px;border-radius:50%;background:#b4441f;left:" + e.clientX + "px;top:" + e.clientY + "px;animation:demo-apasa .5s ease-out forwards";
    document.documentElement.appendChild(r);
    setTimeout(() => r.remove(), 600);
  }, true);
  const asteapta = () => document.documentElement.dataset.hydrated === "true" ? pune() : setTimeout(asteapta, 50);
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", asteapta); else asteapta();
})();`;

/** Înlocuiește codul QR de pe cartonaș cu cel al paginii principale (nu lăsăm în video un QR scanabil spre un eveniment inexistent). */
const QR_ACASA = await QRCode.toString(ACASA, { errorCorrectionLevel: "Q", margin: 4, type: "svg" });
const INLOCUIESTE_QR = `(() => {
  const qr = ${JSON.stringify(QR_ACASA)};
  const fa = () => document.querySelectorAll(".cq-zonaQr svg:not([data-demo])").forEach((s) => {
    const t = document.createElement("template");
    t.innerHTML = qr.replace("<svg", '<svg data-demo="1"');
    const nou = t.content.firstElementChild;
    for (const a of ["class", "width", "height", "style"]) if (s.getAttribute(a)) nou.setAttribute(a, s.getAttribute(a));
    s.replaceWith(nou);
  });
  new MutationObserver(fa).observe(document, { childList: true, subtree: true });
})();`;

let browser;
async function context(tip) {
  const opts =
    tip === "telefon"
      ? { ...devices["Pixel 7"], viewport: { width: TELEFON.width, height: TELEFON.height }, deviceScaleFactor: TELEFON.dpr }
      : { viewport: { width: DESKTOP.width, height: DESKTOP.height }, deviceScaleFactor: DESKTOP.dpr };
  const ctx = await browser.newContext({ ...opts, locale: "ro-RO", timezoneId: "Europe/Bucharest", baseURL: SITE });
  await ctx.addInitScript(CURSOR);
  await ctx.addInitScript(INLOCUIESTE_QR);
  // Pagina găzduită Stripe Checkout nu se înregistrează: plata se simulează (serverul Stripe fals).
  await ctx.route("https://checkout.stripe.com/**", (r) => r.fulfill({ contentType: "text/html", body: "<!doctype html><title>Stripe</title>" }));
  return ctx;
}

async function hidratata(page) {
  await page.locator("html[data-hydrated='true']").waitFor({ state: "attached" });
  await page.locator("#demo-cursor").waitFor({ state: "attached" });
}

const pozitie = new WeakMap();
// Jurnalul cursorului (secunde de ceas, x, y în px CSS): compoziția îl folosește ca să urmărească acțiunea.
const jurnal = new WeakMap();
const noteaza = (page, x, y) => jurnal.get(page)?.push([Date.now() / 1000, Math.round(x), Math.round(y)]);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Mută cursorul lin până la (x, y), în `ms` milisecunde. */
async function muta(page, x, y, ms) {
  const [x0, y0] = pozitie.get(page) ?? [DESKTOP.width * 0.62, DESKTOP.height * 0.78];
  const d = Math.hypot(x - x0, y - y0);
  const durata = ms ?? Math.min(900, 280 + d * 0.9);
  const pasi = Math.max(2, Math.round(durata / 16));
  for (let i = 1; i <= pasi; i++) {
    const k = ease(i / pasi);
    await page.mouse.move(x0 + (x - x0) * k, y0 + (y - y0) * k);
    noteaza(page, x0 + (x - x0) * k, y0 + (y - y0) * k);
    await pauza(durata / pasi);
  }
  pozitie.set(page, [x, y]);
}

/** Derulează lin pagina până când elementul ajunge la `sus` px de marginea de sus. */
async function deruleaza(page, tinta, { sus = 90, ms = 900 } = {}) {
  const y = typeof tinta === "number" ? tinta : await tinta.evaluate((el, sus) => el.getBoundingClientRect().top + scrollY - sus, sus);
  await page.evaluate(
    ([y, ms]) =>
      new Promise((gata) => {
        const y0 = scrollY;
        const max = document.documentElement.scrollHeight - innerHeight;
        const y1 = Math.max(0, Math.min(max, y));
        const t0 = performance.now();
        const pas = (t) => {
          const k = Math.min(1, (t - t0) / ms);
          const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
          scrollTo(0, y0 + (y1 - y0) * e);
          k < 1 ? requestAnimationFrame(pas) : gata();
        };
        requestAnimationFrame(pas);
      }),
    [y, ms],
  );
}

async function centru(loc) {
  await loc.waitFor({ state: "visible" });
  const b = await loc.boundingBox();
  if (!b) throw new Error("Element fără poziție");
  return [b.x + b.width / 2, b.y + b.height / 2];
}

/** Duce cursorul la element și apasă (pe telefon: o atingere). */
async function apasa(page, loc, { ms, pauzaInainte = 120 } = {}) {
  const [x, y] = await centru(loc);
  await muta(page, x, y, ms);
  await pauza(pauzaInainte);
  await page.mouse.down();
  await pauza(70);
  await page.mouse.up();
}

async function scrie(page, text, intarziere = 65) {
  for (const ch of text) {
    await page.keyboard.type(ch);
    await pauza(intarziere * (0.6 + Math.random() * 0.8));
  }
}

/**
 * Înregistrează pagina cât rulează `fn` (CDP screencast) și scrie clipul `<nume>.mp4` la 30 fps.
 * Cadrele vin doar când pagina se schimbă; durata fiecăruia e până la următorul.
 */
async function inregistreaza(page, nume, dim, fn) {
  const cdp = await page.context().newCDPSession(page);
  const cadre = [];
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    cadre.push({ t: metadata.timestamp, data });
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  const latime = Math.round(dim.width * dim.dpr);
  const inaltime = Math.round(dim.height * dim.dpr);
  const start = Date.now() / 1000;
  const cursor = [];
  jurnal.set(page, cursor);
  const [cx, cy] = pozitie.get(page) ?? [dim.width / 2, dim.height / 2];
  cursor.push([start, Math.round(cx), Math.round(cy)]);
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: latime, maxHeight: inaltime, everyNthFrame: 1 });
  await fn();
  await pauza(250);
  const stop = Date.now() / 1000;
  await cdp.send("Page.stopScreencast");
  await cdp.detach();
  jurnal.delete(page);
  return { nume, start, stop, cadre, latime, inaltime, cursor };
}

function scrieClip({ nume, start, stop, cadre, latime, inaltime, cursor }) {
  const dir = join(OUT, nume);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  if (cadre.length === 0) throw new Error(`Clipul ${nume} nu are cadre`);
  const lista = [];
  cadre.forEach((c, i) => {
    const f = `${String(i).padStart(5, "0")}.jpg`;
    writeFileSync(join(dir, f), Buffer.from(c.data, "base64"));
    // primul cadru acoperă și timpul de la pornirea înregistrării
    const de = i === 0 ? start : c.t;
    const pana = i + 1 < cadre.length ? cadre[i + 1].t : stop;
    lista.push(`file '${f}'`, `duration ${Math.max(0.001, pana - de).toFixed(4)}`);
  });
  lista.push(`file '${String(cadre.length - 1).padStart(5, "0")}.jpg'`);
  writeFileSync(join(dir, "lista.txt"), "ffconcat version 1.0\n" + lista.join("\n") + "\n");
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(dir, "lista.txt"),
    "-vf", `scale=${latime}:${inaltime}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${latime}:${inaltime}:0:0:color=0xf3eee4,fps=30,format=yuv420p`,
    "-c:v", "libx264", "-preset", "slow", "-crf", "12", join(OUT, `${nume}.mp4`),
  ]);
  rmSync(dir, { recursive: true, force: true });
  const durata = stop - start;
  console.log(`  ${nume}.mp4  ${durata.toFixed(1)} s, ${cadre.length} cadre`);
  // cursorul, în secunde de la începutul clipului
  return { nume, start, durata, latime, inaltime, cursor: cursor.map(([t, x, y]) => [+(t - start).toFixed(3), x, y]) };
}

// ─── Scenele ──────────────────────────────────────────────────────────────────────────────────────

mkdirSync(OUT, { recursive: true });
await preturi();
await curata();
browser = await chromium.launch();
const clipuri = [];
const inreg = async (page, nume, dim, fn) => {
  const c = scrieClip(await inregistreaza(page, nume, dim, fn));
  clipuri.push(c);
  return c;
};

const org = await (await context("desktop")).newPage();
await org.goto("/");
await hidratata(org);
await org.mouse.move(DESKTOP.width * 0.62, DESKTOP.height * 0.78);
pozitie.set(org, [DESKTOP.width * 0.62, DESKTOP.height * 0.78]);

console.log("Înregistrez:");
// 1. Formularul de pe pagina principală.
let deLa;
await inreg(org, "01-formular", DESKTOP, async () => {
  await pauza(500);
  await apasa(org, org.getByLabel("Adresa de email"));
  await scrie(org, EMAIL, 45);
  await apasa(org, org.getByLabel("Numele evenimentului"));
  await scrie(org, EVENIMENT, 55);
  await apasa(org, org.getByRole("group", { name: "Data evenimentului" }).getByRole("spinbutton").first());
  await scrie(org, DATA, 90);
  await apasa(org, org.getByRole("checkbox", { name: /Accept termenii/ }));
  await pauza(250);
  deLa = new Date();
  await apasa(org, org.getByRole("button", { name: "Creează evenimentul" }));
  await org.waitForURL(/\/auth\/code/);
  await hidratata(org);
  await pauza(400);
});

// 2. Codul din email.
const cod = await codDinEmail(deLa);
await inreg(org, "02-cod", DESKTOP, async () => {
  await pauza(600);
  await apasa(org, org.getByLabel("Codul din email"));
  await scrie(org, cod, 140);
  await pauza(200);
  await apasa(org, org.getByRole("button", { name: "Confirmă" }));
  await org.waitForURL(/\/events\/[0-9a-f-]{36}$/);
  await hidratata(org);
  await pauza(700);
});
const eventId = org.url().split("/").pop();
const token = (await sigur(db.from("events").select("public_token").eq("id", eventId).single())).public_token;

// 3. Perioada de păstrare și plata.
await inreg(org, "03-pastrare", DESKTOP, async () => {
  await pauza(300);
  await deruleaza(org, org.getByText("Perioada de păstrare a fișierelor"), { sus: 150, ms: 1100 });
  await pauza(300);
  await apasa(org, org.getByText("3 luni", { exact: true }));
  await pauza(900);
  await apasa(org, org.getByRole("checkbox", { name: /înceapă imediat/ }));
  await pauza(300);
  await apasa(org, org.getByRole("button", { name: "Plătește și activează" }));
  await pauza(120);
});
await org.waitForURL(/checkout\.stripe\.com/);
const sesiune = org.url().split("/").pop();
const platita = await (await fetch(`${STRIPE_FALS}/__test/sessions/${sesiune}/pay`, { method: "POST" })).json();
const semnatar = new Stripe("sk_test_demo");
const payload = JSON.stringify({ id: `evt_${randomUUID()}`, object: "event", type: "checkout.session.completed", api_version: Stripe.API_VERSION, created: Math.floor(Date.now() / 1000), data: { object: platita } });
const raspuns = await org.request.post("/api/stripe/webhook", {
  headers: { "stripe-signature": semnatar.webhooks.generateTestHeaderString({ payload, secret: env("STRIPE_WEBHOOK_SECRET") }), "content-type": "application/json" },
  data: payload,
});
if (raspuns.status() !== 200) throw new Error(`Webhook ${raspuns.status()}`);

// Pozele altor invitați, deja încărcate (12 poze în total, 4 vin live de la Ioana).
const fisiere = readdirSync(POZE).filter((f) => f.endsWith(".jpg")).sort();
const ALTII = [["Maria", 0], ["Andrei", 1], ["Elena", 3], ["Radu", 5], ["Maria", 6], ["Bianca", 8], ["Andrei", 10], ["Radu", 11]];
for (const [nume, k] of ALTII) await incarcaCaInvitat(token, fisiere[k], nume);
await asteaptaProcesarea(eventId, ALTII.length);

// 4. Evenimentul activ: linkul, codul QR și drumul spre cartonaș.
await org.goto(`/events/${eventId}`);
await hidratata(org);
await inreg(org, "04-activ", DESKTOP, async () => {
  await pauza(900);
  const spre = org.getByRole("link", { name: "Fă cartonașul pentru mese" });
  await deruleaza(org, spre, { sus: 420, ms: 1000 });
  await pauza(300);
  await apasa(org, spre);
  await org.waitForURL(/\/cartonas$/);
  await hidratata(org);
  await pauza(500);
});

// 5. Cartonașul: varianta, textul, fundalul, apoi pagina invitaților.
await inreg(org, "05-cartonas", DESKTOP, async () => {
  await pauza(400);
  await deruleaza(org, org.getByRole("heading", { name: "Cartonașul" }).first(), { sus: 20, ms: 800 });
  await pauza(300);
  await apasa(org, org.getByText("Amuzant", { exact: true }));
  await pauza(700);
  const text = org.getByLabel("Alege un text");
  await apasa(org, text);
  await pauza(250);
  await text.selectOption({ label: "Fiecare poză a voastră e o…" });
  await pauza(900);
  await apasa(org, org.getByText("Crem", { exact: true }));
  await pauza(900);
  await deruleaza(org, org.getByRole("heading", { name: "Pagina invitaților" }), { sus: 30, ms: 1100 });
  await pauza(1600);
  await apasa(org, org.getByRole("button", { name: "Folosește și pe pagina invitaților" }));
  await org.getByText("Invitații văd acum acest cartonaș.").waitFor();
  await pauza(1300);
});

// Cartonașul tipărit, pentru scena „la eveniment” (imagine mare, cu QR-ul paginii principale).
{
  const ctx = await browser.newContext({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 3, locale: "ro-RO", baseURL: SITE });
  await ctx.addInitScript(INLOCUIESTE_QR);
  await ctx.addCookies(await org.context().cookies());
  const p = await ctx.newPage();
  await p.goto(`/events/${eventId}/cartonas`);
  await p.locator("html[data-hydrated='true']").waitFor({ state: "attached" });
  await p.getByText("Amuzant", { exact: true }).click();
  await p.getByLabel("Alege un text").selectOption({ label: "Fiecare poză a voastră e o…" });
  await p.getByText("Crem", { exact: true }).click();
  await p.waitForTimeout(800);
  const foaie = p.getByTestId("card-preview");
  await foaie.screenshot({ path: join(OUT, "cartonas.png") });
  // centrul codului QR, ca fracție din imagine (vizorul telefonului îl mărește)
  const [cb, qb] = [await foaie.boundingBox(), await foaie.locator(".cq-zonaQr").boundingBox()];
  writeFileSync(join(OUT, "cartonas.json"), JSON.stringify({
    w: Math.round(cb.width * 3), h: Math.round(cb.height * 3),
    qr: [+((qb.x + qb.width / 2 - cb.x) / cb.width).toFixed(4), +((qb.y + qb.height / 2 - cb.y) / cb.height).toFixed(4)],
    qw: +(qb.width / cb.width).toFixed(4),
  }));
  await ctx.close();
}

// 6. Invitatul pe telefon și, în același timp, galeria organizatorului.
await org.goto(`/events/${eventId}`);
await hidratata(org);
await deruleaza(org, org.getByRole("region", { name: "Fișierele evenimentului" }).first(), { sus: 70, ms: 10 });
await muta(org, DESKTOP.width * 0.78, DESKTOP.height * 0.9, 10);
const tel = await (await context("telefon")).newPage();
await tel.goto("about:blank");
const deIncarcat = [2, 4, 7, 9].map((k) => join(POZE, fisiere[k]));
const live = inregistreaza(org, "07-galerie-live", DESKTOP, async () => {
  // galeria stă pe loc; invitatul încarcă între timp
  await tel.waitForEvent("close").catch(() => {});
});
const [telClip] = await Promise.all([
  inregistreaza(tel, "06-invitat", TELEFON, async () => {
    await tel.goto(`/e/${token}`);
    await hidratata(tel);
    pozitie.set(tel, [TELEFON.width / 2, TELEFON.height * 0.7]);
    await pauza(2600);
    await apasa(tel, tel.getByLabel("Numele tău (opțional)"), { ms: 400 });
    await scrie(tel, "Ioana", 120);
    await pauza(300);
    const [alege] = await Promise.all([tel.waitForEvent("filechooser"), apasa(tel, tel.getByText("Alege poze și video"), { ms: 400 })]);
    await pauza(500);
    await alege.setFiles(deIncarcat);
    await pauza(600);
    await deruleaza(tel, tel.getByRole("list", { name: "Fișierele tale" }), { sus: 60, ms: 1200 });
    await tel.getByText("Mulțumim, Ioana!").waitFor({ timeout: 60_000 });
    await pauza(600);
    await deruleaza(tel, tel.getByText("Mulțumim, Ioana!"), { sus: 260, ms: 900 });
    await pauza(1800);
  }).then(async (c) => {
    await asteaptaProcesarea(eventId, ALTII.length + deIncarcat.length);
    await pauza(2500);
    await tel.close();
    return c;
  }),
]);
clipuri.push(scrieClip(telClip));
clipuri.push(scrieClip(await live));

// 7. Galeria: o poză deschisă, originalul, apoi arhiva cu tot.
await org.goto(`/events/${eventId}`);
await hidratata(org);
await inreg(org, "08-galerie", DESKTOP, async () => {
  await pauza(300);
  const galerie = org.getByRole("region", { name: "Fișierele evenimentului" }).first();
  await deruleaza(org, galerie, { sus: 70, ms: 1000 });
  await pauza(700);
  await apasa(org, galerie.locator("img").nth(3));
  await pauza(1400);
  await muta(org, ...(await centru(org.getByRole("link", { name: /Descarcă originalul/ }).or(org.getByRole("button", { name: /Descarcă originalul/ })).first())));
  await pauza(900);
  await apasa(org, org.getByRole("button", { name: "Următorul" }));
  await pauza(1100);
  await apasa(org, org.getByRole("button", { name: "Următorul" }));
  await pauza(1100);
  await org.keyboard.press("Escape");
  await pauza(500);
  const tot = org.getByRole("button", { name: "Descarcă tot" });
  await deruleaza(org, tot, { sus: 330, ms: 1000 });
  await pauza(300);
  await apasa(org, tot);
  await org.getByRole("link", { name: /Descarcă arhiva/ }).waitFor({ timeout: 60_000 });
  await pauza(400);
  await muta(org, ...(await centru(org.getByRole("link", { name: /Descarcă arhiva/ }))));
  await pauza(1200);
});

// 8. Cât stau pozele: data ștergerii și prelungirea.
await inreg(org, "09-pastrare-final", DESKTOP, async () => {
  await pauza(300);
  await deruleaza(org, org.getByText("Păstrarea fișierelor").first(), { sus: 60, ms: 1100 });
  await pauza(900);
  await muta(org, ...(await centru(org.getByText(/^6 luni/).first())));
  await pauza(1500);
});

writeFileSync(join(OUT, "clipuri.json"), JSON.stringify({ eventId, token, clipuri }, null, 2));
await browser.close();
console.log(`Gata: ${OUT}`);
