/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuración de Next.js
  reactStrictMode: true,
  
  // Permitir imágenes de Supabase
  images: {
    domains: ['supabase.co'],
  },
};

module.exports = nextConfig;
