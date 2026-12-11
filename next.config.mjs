import withBundleAnalyzer from "@next/bundle-analyzer"

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel's Next.js adapter reads the build output from `.next`, so the
  // stock directory must stay in use there. Everywhere else, production
  // builds go to `.next-build` so they can never corrupt the `.next`
  // directory a running `next dev` uses as its live cache (ChunkLoadError).
  distDir: process.env.VERCEL === '1' ? '.next' : process.env.NODE_ENV === 'production' ? '.next-build' : '.next',
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false,
  },
  // Trim icon/radix barrels — up to ~80KB saved on first-load JS
  experimental: {
    // Inline the small global stylesheet: removes a render-blocking round trip.
    inlineCss: true,
    optimizePackageImports: [
      'lucide-react',
      'lenis',
      '@radix-ui/react-avatar',
      '@radix-ui/react-dialog',
      '@radix-ui/react-slot',
      'clsx',
      'tailwind-merge',
      'class-variance-authority',
    ],
  },
  compiler: {
    // Drop console.* in production (keep error/warn)
    removeConsole:
      process.env.NODE_ENV === 'production'
        ? { exclude: ['error', 'warn'] }
        : false,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // Smaller deviceSizes + imageSizes cut srcSet bloat
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      // Tightened from `**` — explicit allowlist for known image hosts.
      // Add a new entry if you embed external images from another domain.
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'raw.githubusercontent.com' },
      { protocol: 'https', hostname: 'github.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '**.notion.so' },
      { protocol: 'https', hostname: '**.notion.com' },
      { protocol: 'https', hostname: '**.amazonaws.com' },
      { protocol: 'https', hostname: '**.medium.com' },
      { protocol: 'https', hostname: 'miro.medium.com' },
      { protocol: 'https', hostname: 'cdn-images-*.medium.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'i.scdn.co' },
    ],
  },
  // Consolidate the legacy vercel.app host onto the canonical is-a.dev
  // domain. Both hosts serve this same project, so the rule is gated on the
  // incoming host — without that gate every is-a.dev request would bounce
  // back to vercel.app and loop forever.
  async redirects() {
    const canonicalHost = 'thanatphong.is-a.dev'
    const legacyHost = 'thanatphong.vercel.app'
    return [
      {
        // Absolute external destination: an absolute URL keeps the target host
        // explicit instead of reusing the incoming one, which is what would
        // otherwise cause the loop.
        source: '/:path*',
        destination: `https://${canonicalHost}/:path*`,
        // `permanent: true` emits a 308 (Next never emits 301 here). Search
        // engines treat 308 as permanent exactly like 301, and a 308 is the
        // status that preserves non-GET methods. Swap `statusCode: 301` in
        // for this line if a literal 301 is ever required.
        permanent: true,
        has: [{ type: 'host', value: legacyHost }],
      },
    ]
  },
  // Cache static assets aggressively; keep HTML dynamic.
  // NOTE: the immutable rule is production-only. In `next dev`, Turbopack
  // chunk URLs can stay stable across edits — serving them as `immutable`
  // makes browsers reuse stale client JS from disk cache on reload, which
  // surfaces as hydration mismatches and phantom warnings for code that
  // no longer exists (e.g. removed `fill` images, old icon branches).
  async headers() {
    const cacheHeaders =
      process.env.NODE_ENV === 'production'
        ? [
            {
              source: '/:all*(svg|jpg|jpeg|png|webp|avif|css|js|woff|woff2)',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
          ]
        : [];
    const scriptSrc = [
      "'self'",
      "'unsafe-inline'",
      "https://va.vercel-scripts.com",
      "https://vitals.vercel-insights.com",
      // Turbopack's dev client evaluates chunks — production bundles never eval,
      // so keep the production policy strict and silence dev-only noise here.
      ...(process.env.NODE_ENV === "production" ? [] : ["'unsafe-eval'"]),
    ].join(" ");
    return [
      ...cacheHeaders,
      {
        // Baseline hardening headers for every route. CSP ships as
        // report-only first: watch console noise, then flip to enforce.
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy-Report-Only',
            value: [
              "default-src 'self'",
              "script-src " + scriptSrc,
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              "font-src 'self' data:",
              "connect-src 'self' https://va.vercel-scripts.com https://vitals.vercel-insights.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'none'",
            ].join('; '),
          },
        ],
      },
    ]
  },
}

const withAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
})

export default withAnalyzer(nextConfig)
