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
  await expect(play).toHaveAttribute("href", "/demo/memories-demo-1080.mp4");
  await expect(play).toHaveAccessibleName("Vezi cum funcționează (1 minut și 8 secunde)");
  expect(requested.filter((p) => p.endsWith(".mp4"))).toEqual([]);

  await play.click();
  await expect(play).toBeHidden();
  await expect(page).toHaveURL("/");
  const video = page.getByLabel("Video: cum funcționează Memories");
  await expect(video).toHaveJSProperty("controls", true);
  // Sursele apar abia acum: unele browsere (Safari) descarcă video-ul și cu preload="none".
  await expect(video.locator("source")).toHaveCount(2);
  await expect(video.locator("track[kind=captions]")).toHaveAttribute("src", "/demo/memories-demo.ro.vtt");
});

test("fișierele video se servesc pe bucăți, cum le cere Safari", async ({ request }) => {
  for (const file of ["memories-demo-1080.mp4", "memories-demo-720.mp4"]) {
    const res = await request.get(`/demo/${file}`, { headers: { Range: "bytes=0-99" } });
    expect(res.status(), file).toBe(206);
    expect(res.headers()["content-type"], file).toBe("video/mp4");
    expect((await res.body()).length, file).toBe(100);
  }
  const captions = await request.get("/demo/memories-demo.ro.vtt");
  expect(captions.status()).toBe(200);
  expect(await captions.text()).toMatch(/^WEBVTT/);
});
