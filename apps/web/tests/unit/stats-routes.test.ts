import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { POST } = await import("../../app/stats/api/send/route");
const { GET } = await import("../../app/stats/script.js/route");

const WEBSITE = "11111111-1111-4111-8111-111111111111";
const visit = { website: WEBSITE, hostname: "memories.avify.ro", url: "https://memories.avify.ro/?utm_source=tiktok&x=1", referrer: "" };

function send(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("https://memories.avify.ro/stats/api/send", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": "Mozilla/5.0 Test", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("rutele /stats/*", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("UMAMI_INTERNAL_URL", "http://umami:3000");
    vi.stubEnv("UMAMI_WEBSITE_ID", WEBSITE);
    vi.stubEnv("TRUSTED_IP_HEADER", "cf-connecting-ip");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("fără configurare, rutele nu există", async () => {
    vi.stubEnv("UMAMI_WEBSITE_ID", "");
    expect((await POST(send({ type: "event", payload: visit }))).status).toBe(404);
    expect((await GET()).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("trimite la Umami doar vizita curățată, cu IP-ul și browserul din antete", async () => {
    fetchMock.mockResolvedValue(new Response('{"cache":"tok"}', { headers: { "content-type": "application/json" } }));
    const res = await POST(
      send(
        { type: "event", payload: { ...visit, ip: "6.6.6.6", userAgent: "fals" } },
        { "cf-connecting-ip": "203.0.113.7", "cf-ipcountry": "RO", "x-umami-cache": "abc", cookie: "sb=secret", authorization: "Bearer x" },
      ),
    );
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('{"cache":"tok"}');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(String(url)).toBe("http://umami:3000/api/send");
    const headers = init.headers as Headers;
    expect(headers.get("x-forwarded-for")).toBe("203.0.113.7");
    expect(headers.get("user-agent")).toBe("Mozilla/5.0 Test");
    expect(headers.get("cf-ipcountry")).toBe("RO");
    expect(headers.get("x-umami-cache")).toBe("abc");
    expect(headers.has("cookie")).toBe(false);
    expect(headers.has("authorization")).toBe(false);

    const sent = JSON.parse(init.body as string) as { type: string; payload: Record<string, unknown> };
    expect(sent.type).toBe("event");
    expect(sent.payload.url).toBe("/?utm_source=tiktok");
    expect(sent.payload).not.toHaveProperty("ip");
    expect(sent.payload).not.toHaveProperty("userAgent");
  });

  it("nu trimite nimic pentru paginile invitaților, ale organizatorilor sau alt site", async () => {
    for (const url of ["https://memories.avify.ro/e/AbCdEf123", "https://memories.avify.ro/events/1", "https://memories.avify.ro/admin"]) {
      expect((await POST(send({ type: "event", payload: { ...visit, url } }))).status).toBe(204);
    }
    expect((await POST(send({ type: "event", payload: { ...visit, website: "altul" } }))).status).toBe(204);
    expect((await POST(send({ type: "identify", payload: visit }))).status).toBe(204);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("respinge corpurile prea mari sau nevalide", async () => {
    expect((await POST(send("x".repeat(9000)))).status).toBe(413);
    expect((await POST(send("nu e json"))).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("dacă Umami nu răspunde, pagina nu observă nimic", async () => {
    fetchMock.mockRejectedValue(new Error("connect ECONNREFUSED"));
    expect((await POST(send({ type: "event", payload: visit }))).status).toBe(204);
  });

  it("servește scriptul Umami de pe domeniul propriu", async () => {
    fetchMock.mockResolvedValue(new Response("(()=>{})();", { status: 200 }));
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("javascript");
    expect(await res.text()).toBe("(()=>{})();");
    expect(String((fetchMock.mock.calls[0] as [URL])[0])).toBe("http://umami:3000/script.js");
  });

  it("scriptul: Umami oprit → 502", async () => {
    fetchMock.mockRejectedValue(new Error("down"));
    expect((await GET()).status).toBe(502);
  });
});
