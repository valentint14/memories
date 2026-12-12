import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

// Imaginea Docker (apps/web/Dockerfile) folosește serverul autonom; testele rulează cu `next start`.
const standalone = process.env.NEXT_OUTPUT === "standalone";

const config: NextConfig = {
  ...(standalone && {
    output: "standalone",
    // Monorepo: urmărirea dependențelor pornește din rădăcină, ca să includă @memories/shared.
    outputFileTracingRoot: fileURLToPath(new URL("../..", import.meta.url)),
  }),
  transpilePackages: ["@memories/shared"],
  poweredByHeader: false,
  // Documentele legale se citesc la runtime din repository (002, research R9).
  outputFileTracingIncludes: { "/*": ["./content/legal/**/*.md"] },
  experimental: {
    serverActions: { bodySizeLimit: "256kb" },
  },
  // Șablonul gratuit de cartonaș QR (public/sabloane, generat de marketing/tools/media/p07/construieste.mjs):
  // /sabloane deschide editorul; PDF-urile de tipar sunt lângă el.
  async rewrites() {
    return [{ source: "/sabloane", destination: "/sabloane/cartonas-qr.html" }];
  },
  async headers() {
    // Șablonul e un fișier static care merge și offline: politica lui CSP (scriptul propriu după
    // hash, nicio conexiune în afară) e în fișier. Aici doar ce un <meta> nu poate exprima,
    // plus headerele pe care proxy.ts le pune paginilor aplicației (șablonul e exclus de acolo).
    const sablon = [
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'" },
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
    ];
    return [
      // Video-ul de prezentare (public/demo) se schimbă rar: o zi în cache, apoi revalidare în fundal.
      { source: "/demo/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      { source: "/sabloane", headers: sablon },
      { source: "/sabloane/:file*", headers: sablon },
    ];
  },
};

export default config;
