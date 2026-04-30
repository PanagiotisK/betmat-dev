/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'scontent-sof1-1.cdninstagram.com' },
    ],
  },
}

module.exports = nextConfig
