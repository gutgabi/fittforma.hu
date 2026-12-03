/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**.supabase.co' }]
  },
  async redirects() {
    // A régi statikus oldal URL-jei az új szerkezetre mutatnak (SEO és régi linkek miatt)
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/rolam.html', destination: '/rolam', permanent: true },
      { source: '/tornazz-velem.html', destination: '/csoportos-edzesek', permanent: true },
      { source: '/sport', destination: '/csoportos-edzesek', permanent: true },
      { source: '/coaching', destination: '/', permanent: true },
      { source: '/coaching/:path*', destination: '/', permanent: true },
      { source: '/videotar.html', destination: '/videotar', permanent: true },
      { source: '/programok.html', destination: '/naptar', permanent: true },
      { source: '/kapcsolat.html', destination: '/kapcsolat', permanent: true },
      { source: '/belepes.html', destination: '/belepes', permanent: true },
      { source: '/dashboard.html', destination: '/videotar/edzesek', permanent: true },
      { source: '/profile.html', destination: '/fiok', permanent: true },
      { source: '/admin.html', destination: '/admin', permanent: true }
    ];
  }
};

export default nextConfig;
