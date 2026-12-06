// NEXT_OUTPUT=export builds a fully static site in out/ (e.g. for Cloudflare Pages).
// Every page is client-rendered and reads data from the API at NEXT_PUBLIC_API_URL.
const staticExport = process.env.NEXT_OUTPUT === "export";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

module.exports = {
  poweredByHeader: false,
  compiler: { styledComponents: true },
  ...(staticExport
    ? { output: "export", images: { unoptimized: true }, trailingSlash: true }
    : {
        // Applied by `next start` (headers are not supported in a static export).
        headers: async () => [{ source: "/:path*", headers: securityHeaders }],
      }),
};
