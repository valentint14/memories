import { describe, expect, it } from "vitest";
import { durationBucket, isTrackedPath, scrubPayload, scrubReferrer, scrubUrl } from "../../lib/analytics/scrub";

describe("scrubUrl", () => {
  it("lasă paginile publice și scoate hash-ul", () => {
    expect(scrubUrl("https://memories.avify.ro/")).toBe("/");
    expect(scrubUrl("https://memories.avify.ro/privacy#date")).toBe("/privacy");
    expect(scrubUrl("/terms/")).toBe("/terms");
    expect(scrubUrl("/login")).toBe("/login");
  });

  it("păstrează doar parametrii utm_* cu valori sigure", () => {
    expect(scrubUrl("/?utm_source=tiktok&utm_medium=social&utm_content=p00&fbclid=abc&next=%2Fevents%2F1")).toBe(
      "/?utm_source=tiktok&utm_medium=social&utm_content=p00",
    );
    expect(scrubUrl("/?utm_source=a@b.ro")).toBe("/");
    expect(scrubUrl("/?utm_campaign=https://x.ro/tok")).toBe("/");
    expect(scrubUrl(`/?utm_source=${"x".repeat(101)}`)).toBe("/");
    expect(scrubUrl("/?utm_content=p00-story")).toBe("/?utm_content=p00-story");
  });

  it("oprește paginile cu tokenuri și zonele private", () => {
    for (const path of [
      "/e/AbCdEf123",
      "/events",
      "/events/1b7c",
      "/admin",
      "/admin/events",
      "/auth/confirm?token=abc",
      "/auth/code",
      "/reminders?t=abc",
      "/stats/api/send",
      "/privacy/../e/x",
    ]) {
      expect(scrubUrl(path), path).toBeNull();
    }
  });

  it("respinge valorile care nu sunt adrese", () => {
    expect(scrubUrl(undefined)).toBeNull();
    expect(scrubUrl("")).toBeNull();
    expect(scrubUrl(42)).toBeNull();
    expect(scrubUrl("/" + "a".repeat(3000))).toBeNull();
  });
});

describe("isTrackedPath", () => {
  it("doar cele patru pagini publice", () => {
    expect(["/", "/privacy", "/terms", "/login"].every(isTrackedPath)).toBe(true);
    expect(["/e", "/e/x", "/login/x", "/privacy2", "/events"].some(isTrackedPath)).toBe(false);
  });
});

describe("scrubReferrer", () => {
  it("de pe alt site rămâne doar originea", () => {
    expect(scrubReferrer("https://l.facebook.com/l.php?u=https%3A%2F%2Fmemories.avify.ro&h=secret")).toBe("https://l.facebook.com/");
    expect(scrubReferrer("https://www.tiktok.com/@cont/video/123")).toBe("https://www.tiktok.com/");
  });

  it("din site rămâne doar dacă pagina e măsurată", () => {
    expect(scrubReferrer("/privacy")).toBe("/privacy");
    expect(scrubReferrer("/e/AbCdEf123")).toBe("");
    expect(scrubReferrer("/events/1b7c")).toBe("");
  });

  it("goale și neobișnuite", () => {
    expect(scrubReferrer("")).toBe("");
    expect(scrubReferrer(undefined)).toBe("");
    expect(scrubReferrer("javascript:alert(1)")).toBe("");
  });
});

describe("scrubPayload", () => {
  const base = {
    website: "site-id",
    hostname: "memories.avify.ro",
    screen: "390x844",
    language: "ro-RO",
    title: "Memories",
    url: "https://memories.avify.ro/?utm_source=tiktok&code=SECRET",
    referrer: "https://www.tiktok.com/@cont/video/1",
  };

  it("curăță adresa și referrerul", () => {
    expect(scrubPayload("event", base)).toEqual({
      ...base,
      url: "/?utm_source=tiktok",
      referrer: "https://www.tiktok.com/",
    });
  });

  it("scoate câmpurile necunoscute, inclusiv ip, userAgent, id, salt", () => {
    const out = scrubPayload("event", { ...base, ip: "1.2.3.4", userAgent: "x", id: "u1", salt: "s", browser: "b", tag: "t" });
    expect(out).not.toBeNull();
    for (const key of ["ip", "userAgent", "id", "salt", "browser", "tag"]) expect(out).not.toHaveProperty(key);
  });

  it("păstrează evenimentele proprii, cu date simple", () => {
    const out = scrubPayload("event", { ...base, name: "timp-pe-pagina", data: { pagina: "/", interval: "10-30", nested: { a: 1 }, list: [1] } });
    expect(out?.name).toBe("timp-pe-pagina");
    expect(out?.data).toEqual({ pagina: "/", interval: "10-30" });
  });

  it("oprește paginile private și alte tipuri de trimitere", () => {
    expect(scrubPayload("event", { ...base, url: "https://memories.avify.ro/e/AbCdEf123" })).toBeNull();
    expect(scrubPayload("identify", base)).toBeNull();
    expect(scrubPayload("error", base)).toBeNull();
    expect(scrubPayload("event", null)).toBeNull();
    expect(scrubPayload("event", "x")).toBeNull();
  });
});

describe("durationBucket", () => {
  it("intervale", () => {
    expect(durationBucket(0)).toBe("0-10");
    expect(durationBucket(9.9)).toBe("0-10");
    expect(durationBucket(10)).toBe("10-30");
    expect(durationBucket(59)).toBe("30-60");
    expect(durationBucket(60)).toBe("60-180");
    expect(durationBucket(179)).toBe("60-180");
    expect(durationBucket(180)).toBe("180+");
  });
});
