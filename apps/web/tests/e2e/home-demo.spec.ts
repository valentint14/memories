import { expect, test } from "@playwright/test";
import { gotoHydrated } from "./support/page";

// Video-ul de prezentare de pe pagina principală: nu încetinește pagina și pornește pe loc la apăsare.

test("video-ul de prezentare se descarcă doar la apăsare și pornește în pagină", async ({ page }) => {
  const requested: string[] = [];
  page.on("request", (r) => {
    const path = new URL(r.url()).pathname;
    if (path.startsWith("/demo/")) requested.push(path);
  });
  await gotoHydrated(page, "/");

  // Fără JavaScript, linkul deschide fișierul în playerul browserului.
  const play = page.getByRole("link", { name: /^Vezi cum funcționează/ });
  await expect(play).toHaveAttribute("href", /^\/demo\/memories-demo-1080\.mp4\?v=[\w-]+$/);
  await expect(play).toHaveAccessibleName("Vezi cum funcționează (1 minut și 13 secunde)");
  expect(requested.filter((p) => p.endsWith(".mp4"))).toEqual([]);

  await play.click();
  await expect(play).toBeHidden();
  await expect(page).toHaveURL("/");
  const video = page.getByLabel("Video: cum funcționează Memories");
  await expect(video).toHaveJSProperty("controls", true);
  // Sursele apar abia acum: unele browsere (Safari) descarcă video-ul și cu preload="none".
  await expect(video.locator("source")).toHaveCount(2);
  await expect(video.locator("track[kind=captions]")).toHaveAttribute("src", /^\/demo\/memories-demo\.ro\.vtt\?v=[\w-]+$/);
});

test("după rotirea telefonului în peisaj și înapoi, video-ul încape din nou în ecran", async ({ page, isMobile }) => {
  test.skip(!isMobile, "rotirea are sens doar pe telefon");
  await gotoHydrated(page, "/");
  await page.getByRole("link", { name: /^Vezi cum funcționează/ }).click();
  const portrait = page.viewportSize() ?? { width: 390, height: 844 };

  await page.setViewportSize({ width: portrait.height, height: portrait.width });
  await page.setViewportSize(portrait);
  // Nimic mai lat decât ecranul, iar video-ul se termină înaintea marginii din dreapta.
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(portrait.width);
  const box = await page.getByLabel("Video: cum funcționează Memories").boundingBox();
  expect((box?.x ?? 0) + (box?.width ?? Infinity)).toBeLessThanOrEqual(portrait.width);
});

test("fișierele video se servesc pe bucăți, cum le cere Safari", async ({ request }) => {
  // Cu versiunea în adresă (?v=…), ca pe pagină.
  for (const file of ["memories-demo-1080.mp4?v=test", "memories-demo-720.mp4?v=test"]) {
    const res = await request.get(`/demo/${file}`, { headers: { Range: "bytes=0-99" } });
    expect(res.status(), file).toBe(206);
    expect(res.headers()["content-type"], file).toBe("video/mp4");
    expect((await res.body()).length, file).toBe(100);
  }
  const captions = await request.get("/demo/memories-demo.ro.vtt");
  expect(captions.status()).toBe(200);
  expect(await captions.text()).toMatch(/^WEBVTT/);
});
