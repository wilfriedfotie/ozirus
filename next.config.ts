import { SUBDOMAIN_ROUTES } from './lib/subdomains'

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },

  // Sous-domaines (mvp.ozirus.agency → /mvp, formation.ozirus.agency → /formation-ia…),
  // déclarés dans lib/subdomains.ts. Chaque domaine doit aussi être ajouté au projet Vercel.
  async rewrites() {
    return {
      beforeFiles: SUBDOMAIN_ROUTES.flatMap(({ subdomain, route, subpaths }) => {
        const has = [{ type: 'host' as const, value: `${subdomain}\\..+` }]
        // Les réécritures s'enchaînent dans l'ordre : `/<slug>` passe AVANT `/`, sinon `/` → route
        // serait ensuite repris par `/<slug>` (`/ressources` → `/ressources/ressources`).
        return [
          ...(subpaths ? [{ source: '/:slug([a-z0-9-]+)', has, destination: `${route}/:slug` }] : []),
          { source: '/', has, destination: route },
        ]
      }),
    }
  },

  // Photos de plats et de restaurants de démo de la landing resto (app/resto).
  images: {
    remotePatterns: [{ protocol: 'https' as const, hostname: 'images.unsplash.com' }],
  },

  typescript: {
    // Ignore les erreurs TypeScript pendant le build
    ignoreBuildErrors: true,
  },
  eslint: {
    // Ignore les erreurs ESLint pendant le build
    ignoreDuringBuilds: true,
  },
}

module.exports = nextConfig
