import type { NextConfig } from 'next';
const isDev = process.env.NODE_ENV !== 'production';
const scriptSrc = isDev
  ? "'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com"
  : "'self' 'unsafe-inline' https://checkout.razorpay.com";
const config: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Content-Security-Policy', value: `default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co https://*.razorpay.com; frame-src https://*.razorpay.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'` },
    ] }, { source: '/:s(admin|account|cart|checkout|wishlist|track|legacy-product)/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }];
  },
  async redirects() {
    return [
      {source:'/index.html',destination:'/',permanent:true},
      {source:'/cart3.html',destination:'/cart',permanent:true},
      {source:'/checkout3.html',destination:'/checkout',permanent:true},
      ...['about','services','privacy','terms'].map(x=>({source:'/'+x+'.html',destination:'/'+x,permanent:true})),
      {source:'/product3.html',destination:'/legacy-product',permanent:true},
    ];
  },
};
export default config;
