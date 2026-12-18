const { withSentryConfig } = require('@sentry/nextjs')

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // @react-pdf/renderer loads pdfkit's standard-font modules (Helvetica.cjs,
  // TimesRoman.cjs, ...) with a dynamic require that Next's file tracing
  // cannot see, so they were missing from the Vercel function and every PDF
  // download failed with MODULE_NOT_FOUND. Force them into both PDF routes.
  experimental: {
    outputFileTracingIncludes: {
      '/api/mid-journey/download-pdf': ['./node_modules/pdfkit/js/**/*'],
      '/api/final-blueprint/download-pdf': ['./node_modules/pdfkit/js/**/*'],
    },
  },

  // Subdomain routing for Called to Carry.
  // calledtocarry.awakeningdestiny.global/<path> → pages/called-to-carry/<path>
  // Two rules handle nested + top-level paths. Exclusions keep /api, /_next,
  // and shared portal routes (blueprint, self-paced, login, etc.) on the main app.
  async rewrites() {
    return {
      beforeFiles: [
        // Nested paths: /a/b/c → /called-to-carry/a/b/c
        {
          has: [{ type: 'host', value: 'calledtocarry.awakeningdestiny.global' }],
          source: '/:path((?!api|_next|_vercel|favicon\\.ico|self-paced|blueprint|login|dashboard|modules|auth|success|admin)[^/]+)/:rest*',
          destination: '/called-to-carry/:path/:rest*',
        },
        // Top-level paths: /a → /called-to-carry/a
        {
          has: [{ type: 'host', value: 'calledtocarry.awakeningdestiny.global' }],
          source: '/:path((?!api|_next|_vercel|favicon\\.ico|self-paced|blueprint|login|dashboard|modules|auth|success|admin)[^/]+)',
          destination: '/called-to-carry/:path',
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

const sentryWebpackPluginOptions = {
  silent: true,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  hideSourceMaps: true,
  disableLogger: true,
};

module.exports = process.env.NEXT_PUBLIC_SENTRY_DSN
  ? withSentryConfig(nextConfig, sentryWebpackPluginOptions)
  : nextConfig;