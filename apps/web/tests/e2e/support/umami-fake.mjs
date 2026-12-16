// Umami fals pentru e2e (statistici de vizitare): servește un tracker minimal care face ce face cel
// real în privința lucrurilor testate (atributele `data-*` ale scriptului, `beforeSend`, `track`,
// pushState, clickurile pe `data-umami-event`) și păstrează ce primește la `POST /api/send`.
//   GET  /script.js          trackerul
//   POST /api/send           colectorul (păstrează cererea, răspunde cu un „cache” de probă)
//   GET  /__test/received    cererile primite, în ordine
//   POST /__test/reset       golește lista
//   GET  /health
import { createServer } from "node:http";

const port = Number(process.env.UMAMI_FAKE_PORT ?? 12112);
const received = [];

const TRACKER = `(() => {
  const s = document.currentScript;
  if (!s) return;
  const attr = (n) => s.getAttribute("data-" + n);
  const website = attr("website-id");
  const host = attr("host-url") || "";
  const domains = (attr("domains") || "").split(",").map((x) => x.trim()).filter(Boolean);
  if (domains.length && !domains.includes(location.hostname)) return;
  if (attr("do-not-track") === "true" && navigator.doNotTrack === "1") return;
  const beforeSendName = attr("before-send");
  const clean = () => location.href.split("#")[0];
  let currentUrl = clean();
  let currentRef = document.referrer;
  const payload = () => ({ website, hostname: location.hostname, screen: screen.width + "x" + screen.height,
    language: navigator.language, title: document.title, url: currentUrl, referrer: currentRef });
  const send = async (p) => {
    const cb = beforeSendName && window[beforeSendName];
    if (typeof cb === "function") p = await cb("event", p);
    if (!p) return;
    await fetch(host + "/api/send", { method: "POST", keepalive: true, headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "event", payload: p }) }).catch(() => {});
  };
  const track = (name, data) =>
    typeof name === "string" ? send({ ...payload(), name, data })
    : typeof name === "function" ? send(name(payload()))
    : send(payload());
  window.umami = { track };
  track();
  const push = history.pushState;
  history.pushState = function (...args) {
    const r = push.apply(this, args);
    const next = clean();
    if (next !== currentUrl) { currentRef = currentUrl; currentUrl = next; setTimeout(() => track(), 50); }
    return r;
  };
  document.addEventListener("click", (e) => {
    const el = e.target.closest && e.target.closest("[data-umami-event]");
    if (!el) return;
    const data = {};
    for (const n of el.getAttributeNames()) {
      const m = n.match(/^data-umami-event-([\\w-]+)$/);
      if (m) data[m[1]] = el.getAttribute(n);
    }
    send({ ...payload(), name: el.getAttribute("data-umami-event"), data });
  }, true);
})();`;

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (req.method === "GET" && url.pathname === "/health") return json(res, 200, { ok: true });
  if (req.method === "GET" && url.pathname === "/script.js") {
    res.writeHead(200, { "content-type": "text/javascript" });
    return res.end(TRACKER);
  }
  if (req.method === "GET" && url.pathname === "/__test/received") return json(res, 200, received);
  if (req.method === "POST" && url.pathname === "/__test/reset") {
    received.length = 0;
    return json(res, 200, { ok: true });
  }
  if (req.method === "POST" && url.pathname === "/api/send") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const { cookie, authorization, "x-forwarded-for": forwardedFor, "user-agent": userAgent } = req.headers;
      received.push({ headers: { cookie, authorization, forwardedFor, userAgent }, body: JSON.parse(body || "{}") });
      json(res, 200, { cache: "fake" });
    });
    return;
  }
  json(res, 404, { error: "not found" });
}).listen(port, "127.0.0.1", () => console.log(`umami-fake pe ${String(port)}`));
