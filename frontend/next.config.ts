import type { NextConfig } from 'next'

// En-têtes de sécurité appliqués à toutes les routes. Pas de Content-Security-Policy :
// une politique trop stricte casserait les connecteurs de portefeuille (WalletConnect,
// MetaMask SDK, scripts injectés) et demanderait un travail de réglage à part.
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
]

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  },
}

export default nextConfig
