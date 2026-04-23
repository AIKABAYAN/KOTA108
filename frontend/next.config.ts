import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ['thrush-clean-bass.ngrok-free.app'],
  async rewrites() {
    return [
      {
        source: '/api/v1/tts/:path*',
        destination: 'http://xtts-backend-gpu:8000/api/v1/tts/:path*',
      },
    ];
  },
};

export default nextConfig;
