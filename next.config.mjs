/** @type {import('next').NextConfig} */
const nextConfig = {
  // Đặt cấu hình dung lượng 10MB vào đúng chuẩn experimental
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  images: {
    // Cho phép nén/thu nhỏ ảnh nội bộ, kể cả /api/cover?v=...
    localPatterns: [{ pathname: '/**' }],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
      },
      {
        protocol: 'https',
        hostname: '**.public.blob.vercel-storage.com',
      },
      {
        protocol: 'https',
        hostname: 'img.clerk.com',
      },
    ],
  },
};

export default nextConfig;