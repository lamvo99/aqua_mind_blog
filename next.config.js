const wave1 = require('./lib/wave1-redirects.json')
const remediationRedirects = require('./lib/remediation-redirects.json')

function isActivatableWave1Group(group) {
  return (
    group.status === 'READY_FOR_ACTIVATION' &&
    group.contentMigrated === true &&
    group.factualApproved === true &&
    group.editorialApproved === true
  )
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next 15 can stream metadata after the HTML shell for dynamic routes. That
  // puts title/description in the body for crawlers and social scrapers that
  // do not wait for streaming. Force blocking metadata for every user agent.
  htmlLimitedBots: /.*/,
  // Allow tooling (E2E tests, CI) to build/serve into an isolated directory so the
  // normal `.next` build output is never replaced. Defaults to `.next`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/tools/setup-planner',
        destination: '/setup-planner',
        permanent: true,
      },
      {
        source: '/tools/diagnostic',
        destination: '/problems/diagnose',
        permanent: true,
      },
      {
        source: '/plants/java-moss',
        destination: '/plants/taxiphyllum-barbieri',
        permanent: true,
      },
      {
        source: '/corals/acan-lords',
        destination: '/corals/acan-lord',
        permanent: true,
      },
      // Audited remediation: merged duplicates and de-prefixed slugs.
      ...remediationRedirects,
      // Wave 1 redirects are data-driven. W1-09 and W1-10 are activated after
      // content migration/link updates; the remaining groups stay disabled until
      // their specialist/editorial gates are cleared.
      ...wave1.groups
        .filter(isActivatableWave1Group)
        .map((group) => ({
          source: group.secondary,
          destination: group.primary,
          statusCode: 301,
        })),
    ];
  },
};
module.exports = nextConfig;
