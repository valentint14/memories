import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { loginAsNewAdmin, loginWithMagicLink } from "./support/auth";
import { createAdmin, createEvent, createOrganizer, serviceClient } from "./support/db";
import { fillDate, gotoHydrated, uniqueName } from "./support/page";
import { futureDate } from "./support/self-service";
import { payFakeSession, sendWebhook, sessionIdFromCheckoutUrl, stubCheckoutPage } from "./support/stripe";

// Cartonașul cu cod QR, doar pentru evenimentele plătite, și comanda tipărită prin Krafted by AVIFY (006).

async function pdfOf(page: Page): Promise<{ name: string; pdf: Buffer }> {
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descarcă PDF" }).click()]);
  const chunks: Buffer[] = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk as Buffer);
  return { name: download.suggestedFilename(), pdf: Buffer.concat(chunks) };
}

async function activeEvent(page: Page, name: string, months = 3): Promise<string> {
  const email = await createOrganizer();
  const event = await createEvent({ organizerEmail: email, name, months });
  await loginWithMagicLink(page, email);
  return event.id;
}

test("/sabloane nu mai e public: duce la evenimente, cu autentificare", async ({ page }) => {
  await page.goto("/sabloane");
  await expect(page).toHaveURL(/\/login/);
});

test("evenimentul neplătit nu are cartonaș", async ({ page }) => {
  await loginWithMagicLink(page, await createOrganizer());
  await gotoHydrated(page, "/events/new");
  await page.getByLabel("Numele evenimentului").fill(uniqueName("Nunta neplătită"));
  await fillDate(page, "Data evenimentului", futureDate(20));
  await page.getByRole("checkbox", { name: /Accept termenii/ }).check();
  await page.getByRole("button", { name: "Creează evenimentul" }).click();
  await expect(page).toHaveURL(/\/events\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("link", { name: "Fă cartonașul pentru mese" })).toHaveCount(0);
  await gotoHydrated(page, `${page.url()}/cartonas`);
  await expect(page.getByText("după ce evenimentul este activ")).toBeVisible();
  await expect(page.getByTestId("card-preview")).toHaveCount(0);
});

test("organizatorul evenimentului activ își face cartonașul și îl descarcă", async ({ page }) => {
  const errors: string[] = [];
  // Safari scrie ca erori și avertismente care nu țin de pagină: cheia `interactive-widget` din
  // viewport (pe care nu o cunoaște) și preîncărcările Next oprite la navigare.
  const noise = [/Viewport argument key "interactive-widget"/, /\?_rsc=.* due to access control checks/];
  page.on("console", (m) => m.type() === "error" && !noise.some((re) => re.test(m.text())) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  const eventId = await activeEvent(page, "Revelion la Ana");
  await gotoHydrated(page, `/events/${eventId}`);
  await page.getByRole("link", { name: "Fă cartonașul pentru mese" }).click();
  await expect(page).toHaveURL(new RegExp(`/events/${eventId}/cartonas$`));

  const preview = page.getByTestId("card-preview");
  // codul QR al evenimentului e deja pe cartonaș, cu numele lui
  await expect(preview.locator(".cq-zonaQr svg")).toBeVisible();
  // previzualizarea se micșorează după ecran: pagina nu se lărgește (pe telefon). Lățimea se compară
  // cu ecranul emulat, nu cu `clientWidth`: Safari pe telefon lărgește fereastra după conținut. Dacă
  // pagina se lărgește, mesajul numește elementele care ies din ecran.
  const screenWidth = page.viewportSize()?.width ?? 0;
  try {
    await expect
      .poll(() =>
        page.evaluate((vw) => {
          const out = [...document.querySelectorAll("body *")]
            .map((e) => ({ e, right: Math.round(e.getBoundingClientRect().right) }))
            .filter(({ right }) => right > vw + 1)
            .sort((a, b) => b.right - a.right)
            .slice(0, 8)
            .map(({ e, right }) => `${e.tagName.toLowerCase()}.${e.getAttribute("class")?.slice(0, 70) ?? ""} → ${String(right)}px`);
          const d = document.documentElement;
          if (d.scrollWidth <= vw) return { scrollWidth: "ok", out };
          // conținut care iese din cutia lui (text, pseudo-elemente) nu apare în `out`: îl căutăm separat
          const name = (e: Element) => `${e.tagName.toLowerCase()}.${e.getAttribute("class")?.slice(0, 50) ?? ""}`;
          const text: string[] = [];
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n && text.length < 5; n = walker.nextNode()) {
            const range = document.createRange();
            range.selectNodeContents(n);
            const right = Math.round(range.getBoundingClientRect().right);
            if (right > vw + 1) text.push(`"${(n.textContent ?? "").trim().slice(0, 40)}" în ${n.parentElement ? name(n.parentElement) : "?"} → ${String(right)}px`);
          }
          return {
            scrollWidth: `${String(d.scrollWidth)} > ${String(vw)} (client ${String(d.clientWidth)}, inner ${String(window.innerWidth)})`,
            out,
            text,
          };
        }, screenWidth),
      )
      .toEqual({ scrollWidth: "ok", out: [] });
  } catch (error) {
    // Diagnostic (modifică pagina, de aceea abia după ce verificarea a picat): lățimea după o
    // reașezare completă și drumul până la elementul a cărui ascundere aduce pagina în ecran.
    const found = await page.evaluate((vw) => {
      const d = document.documentElement;
      const name = (e: Element) => `${e.tagName.toLowerCase()}.${e.getAttribute("class")?.slice(0, 50) ?? ""}`;
      const before = d.scrollWidth;
      const path: string[] = [];
      let el: Element = document.body;
      for (let depth = 0; depth < 25; depth++) {
        let next: HTMLElement | SVGElement | null = null;
        for (const c of el.children) {
          if (!(c instanceof HTMLElement) && !(c instanceof SVGElement)) continue;
          const prev = c.style.display;
          c.style.display = "none";
          const w = d.scrollWidth;
          c.style.display = prev;
          if (w <= vw) {
            next = c;
            break;
          }
        }
        if (!next) break;
        const r = next.getBoundingClientRect();
        const cs = getComputedStyle(next);
        path.push(`${name(next)} [x ${String(Math.round(r.left))} w ${String(Math.round(r.width))} sw ${String(next.scrollWidth)} ${cs.position} ${cs.display}]`);
        el = next;
      }
      // copiii ultimelor două cutii din drum: mărime, font și dacă ascunderea lor readuce pagina în ecran
      const parents: Element[] = [];
      for (let p: Element | null = el.parentElement, i = 0; p && i < 2; p = p.parentElement, i++) parents.push(p);
      const children = parents.map((p) =>
        [...p.children].map((c) => {
          if (!(c instanceof HTMLElement)) return name(c);
          const prev = c.style.display;
          c.style.display = "none";
          const w = d.scrollWidth;
          c.style.display = prev;
          const r = c.getBoundingClientRect();
          const cs = getComputedStyle(c);
          return `${name(c)}#${c.id} [x ${String(Math.round(r.left))} w ${String(Math.round(r.width))} sw ${String(c.scrollWidth)} cw ${cs.width} fs ${cs.fontSize} pos ${cs.position}] fără el: ${String(w)}`;
        }),
      );
      // experimente: fiecare schimbare, apoi reașezarea completă a paginii și lățimea ei
      const relayout = () => {
        document.body.style.display = "none";
        document.body.getBoundingClientRect();
        document.body.style.display = "";
        return d.scrollWidth;
      };
      const select = document.querySelector<HTMLSelectElement>("#card-preset");
      const area = document.querySelector<HTMLTextAreaElement>("#card-text");
      const box = select?.parentElement;
      const experiments: Record<string, number> = {};
      const tryStyle = (key: string, target: HTMLElement | null | undefined, prop: string, value: string) => {
        if (!target) return;
        const prev = target.style.getPropertyValue(prop);
        target.style.setProperty(prop, value);
        experiments[key] = relayout();
        target.style.setProperty(prop, prev);
      };
      tryStyle("fără listă", select, "display", "none");
      tryStyle("fără câmpul de text", area, "display", "none");
      tryStyle("listă 327px", select, "width", "327px");
      tryStyle("câmp 327px", area, "width", "327px");
      tryStyle("cutie block", box, "display", "block");
      tryStyle("listă appearance none", select, "appearance", "none");
      if (select) {
        const texts = [...select.options].map((o) => o.text);
        for (const o of select.options) o.text = "x";
        experiments["opțiuni scurte"] = relayout();
        [...select.options].forEach((o, i) => (o.text = texts[i] ?? ""));
      }
      if (area) {
        const v = area.value;
        area.value = "x";
        experiments["text scurt"] = relayout();
        area.value = v;
      }
      experiments["la final"] = relayout();
      document.body.style.display = "none";
      const hidden = d.scrollWidth;
      document.body.style.display = "";
      return { before, hidden, afterRelayout: d.scrollWidth, path, children, experiments };
    }, screenWidth);
    throw new Error(`${String(error)}\n${JSON.stringify(found, null, 2)}`, { cause: error });
  }
  await expect(preview.locator(".cq-nume")).toHaveText("Revelion la Ana");
  await expect(preview.locator(".cq-web")).toHaveText(new URL(process.env.APP_URL ?? "http://localhost:3000").host);
  await expect(preview.locator(".cq-motiv")).toHaveAttribute("data-motiv", "aparat");
  await page.getByLabel("Alege un text").selectOption({ label: "Romantic: Fiecare poză a voastră e o amintire în plus pentru noi." });
  await expect(preview.locator(".cq-motiv")).toHaveAttribute("data-motiv", "inimi");
  const accessibility = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).exclude('[data-testid="card-preview"]').analyze();
  expect(accessibility.violations.map((v) => v.id)).toEqual([]);
  // 10×15 nu mai există
  await expect(page.getByRole("radio", { name: "10×15 cm" })).toHaveCount(0);

  // A6 la tipografie: cartonașul plus 3 mm de tăiere pe fiecare latură (111 × 154 mm)
  await page.getByRole("radio", { name: "La tipografie" }).check({ force: true });
  const a6 = await pdfOf(page);
  expect(a6.name).toBe("cartonas-qr_revelion-la-ana_a6_tipografie.pdf");
  expect(a6.pdf.subarray(0, 8).toString("latin1")).toBe("%PDF-1.4");
  expect(a6.pdf.toString("latin1")).toContain("/MediaBox [0 0 314.646 436.535]");
  expect(a6.pdf.length).toBeGreaterThan(50_000);

  // 7×9 cm acasă: pe o foaie A4
  await page.getByRole("radio", { name: "7×9 cm" }).check({ force: true });
  await page.getByRole("radio", { name: "Acasă, pe A4" }).check({ force: true });
  const small = await pdfOf(page);
  expect(small.name).toBe("cartonas-qr_revelion-la-ana_7x9_a4.pdf");
  expect(small.pdf.toString("latin1")).toContain("/MediaBox [0 0 595.276 841.890]");
  await expect(page.getByText(/^Gata: /)).toBeVisible();
  expect(errors).toEqual([]);
});

test("comanda Krafted: prețul se calculează, plata o confirmă, Krafted o tipărește și o expediază", async ({ page, browser }) => {
  const eventName = uniqueName("Nunta Mariei");
  const eventId = await activeEvent(page, eventName);
  await gotoHydrated(page, `/events/${eventId}/cartonas`);
  const order = page.getByRole("region", { name: "Ți-l facem noi · Krafted by AVIFY" });

  // pachetul de 3 luni: 75 incluse; 80 crem = 30 + 5 × 1 + 80 × 0,50 = 75 lei
  await expect(order.getByTestId("print-total")).toHaveText(/^30,00\sRON$/);
  await page.getByRole("radio", { name: "Crem" }).check({ force: true });
  await order.getByLabel("Câte cartonașe").fill("80");
  await expect(order.getByTestId("print-total")).toHaveText(/^75,00\sRON$/);

  await order.getByLabel("Nume și prenume").fill("Maria Pop");
  await order.getByLabel("Telefon (pentru curier)").fill("0722 123 456");
  await order.getByLabel(/^Adresa/).fill("Str. Florilor 1, ap. 3");
  await order.getByLabel("Localitatea").fill("Cluj-Napoca");
  await order.getByLabel("Județul").fill("Cluj");
  await order.getByLabel("Codul poștal").fill("400000");
  await order.getByLabel(/produsele personalizate/).check();

  await stubCheckoutPage(page);
  await order.getByRole("button", { name: "Plătește și comandă" }).click();
  const sessionId = await sessionIdFromCheckoutUrl(page);
  const { data: open } = await serviceClient()
    .from("print_orders")
    .select("status, quantity, background, amount_minor, included_quantity, ship_phone")
    .eq("stripe_session_id", sessionId)
    .single();
  expect(open).toEqual({ status: "open", quantity: 80, background: "crem", amount_minor: 7500, included_quantity: 75, ship_phone: "0722123456" });

  // Plătită, iar la întoarcere pagina confirmă singură (fără webhook); webhook-ul ulterior nu dublează nimic.
  const session = await payFakeSession(sessionId);
  await gotoHydrated(page, `/events/${eventId}/cartonas?comanda=${sessionId}`);
  await expect(page.getByText("Am primit plata. Mulțumim!")).toBeVisible();
  await expect(page.getByTestId("print-order-status")).toContainText("80 cartonașe");
  expect(await sendWebhook(page, "checkout.session.completed", session)).toBe(200);
  const { data: paid } = await serviceClient().from("print_orders").select("status").eq("event_id", eventId);
  expect(paid).toEqual([{ status: "paid" }]);
  await expect(page.getByRole("button", { name: "Plătește și comandă" })).toHaveCount(0);

  // Krafted: administratorul descarcă PDF-ul de tipar (A6 cu 3 mm de tăiere) și marchează comanda expediată.
  const adminContext = await browser.newContext();
  const admin = await adminContext.newPage();
  await loginAsNewAdmin(admin, await createAdmin());
  await gotoHydrated(admin, "/admin/print-orders");
  const row = admin.getByTestId("print-order").filter({ hasText: eventName });
  await expect(row).toContainText("80 × A6");
  await expect(row).toContainText("0722123456");
  const [download] = await Promise.all([admin.waitForEvent("download"), row.getByRole("button", { name: "Descarcă PDF-ul de tipar" }).click()]);
  expect(download.suggestedFilename()).toMatch(/^cartonas-qr_nunta-mariei-[a-z0-9-]+_a6_tipografie\.pdf$/);
  const chunks: Buffer[] = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk as Buffer);
  expect(Buffer.concat(chunks).toString("latin1")).toContain("/MediaBox [0 0 314.646 436.535]");
  await row.getByLabel("Numărul AWB (opțional)").fill("AWB123456");
  await row.getByRole("button", { name: "Marchează expediată" }).click();
  await expect(row).toContainText("AWB AWB123456");
  await adminContext.close();

  await gotoHydrated(page, `/events/${eventId}/cartonas`);
  await expect(page.getByTestId("print-order-status")).toContainText("AWB123456");
});
