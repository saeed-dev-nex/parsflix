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
      // Hosts used by artwork URLs in the data rendered by MediaCard /
      // HeroSlide (incl. the sample catalog data in src/data/mockData.ts).
      { protocol: "https", hostname: "wallpaperaccess.com" },
      { protocol: "https", hostname: "wallpapercave.com" },
      { protocol: "https", hostname: "images6.alphacoders.com" },
      { protocol: "https", hostname: "www.movieposters.com" },
      { protocol: "https", hostname: "www.pngmart.com" },
    ],
  },
};

export default nextConfig;
