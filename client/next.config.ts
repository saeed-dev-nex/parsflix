import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  // Poster/backdrop/person images are served by Cloudinary (uploads) and
  // TMDB (source artwork). Without remotePatterns, next/image refuses to
  // optimize/serve them.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "image.tmdb.org" },
    ],
  },
};

export default nextConfig;
