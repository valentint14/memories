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
  // Șablonul de cartonaș QR nu mai e public (006): îl fac doar organizatorii evenimentelor plătite,
  // în pagina evenimentului. Linkurile vechi duc la lista evenimentelor (cu autentificare).
  async redirects() {
    return [
      { source: "/sabloane", destination: "/events", permanent: false },
      { source: "/sabloane/:file*", destination: "/events", permanent: false },
    ];
  },
  async headers() {
    return [
      // Video-ul de prezentare (public/demo) se schimbă rar: o zi în cache, apoi revalidare în fundal.
      { source: "/demo/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
};

export default config;
