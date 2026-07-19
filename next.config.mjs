/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Keep this list to hosts you actually trust (wildcarding "**" is a known DoS/
    // content-injection vector for the Image Optimizer). Add more as needed, e.g. your
    // own CDN or S3 bucket for cover images.
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // Google avatars
      { protocol: "https", hostname: "images.unsplash.com" }, // demo seed cover images
      { protocol: "https", hostname: "api.dicebear.com" }, // demo seed avatar
    ],
  },
};

export default nextConfig;
