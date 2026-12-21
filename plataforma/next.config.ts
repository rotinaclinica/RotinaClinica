import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://js.stripe.com https://sdk.mercadopago.com https://www.youtube.com https://s.ytimg.com https://connect.facebook.net https://www.googletagmanager.com https://www.google-analytics.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://*.mux.com https://image.mux.com https://img.youtube.com https://i.ytimg.com https://www.facebook.com https://connect.facebook.net https://www.googletagmanager.com https://www.google-analytics.com",
      "media-src 'self' https://*.mux.com blob:",
      "frame-src https://js.stripe.com https://hooks.stripe.com https://www.youtube.com https://www.youtube-nocookie.com https://image.mux.com",
      "connect-src 'self' https://api.stripe.com https://api.mercadopago.com https://api.mux.com https://ingest.mux.com wss://stream.mux.com https://connect.facebook.net https://www.facebook.com https://www.google-analytics.com https://www.googletagmanager.com https://*.google-analytics.com https://*.vercel-insights.com https://*.run.app https://*.on.aws",
      "font-src 'self' data:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "upgrade-insecure-requests",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // Links curtos para bio/stories. Temporário (307) para poder trocar o destino depois.
  async redirects() {
    return [
      {
        source: "/bw",
        destination: "/assinatura?utm_source=ig&utm_medium=social&utm_content=bio",
        permanent: false,
      },
      // Black Week 2026 encerrada: links antigos (anúncios, e-mails, stories) caem nos planos
      { source: "/black-week", destination: "/assinatura", permanent: false },
      { source: "/black-friday", destination: "/assinatura", permanent: false },
      // Tour removido em 20/12/26: o conteúdo passou para a home e para os planos
      { source: "/tour", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
