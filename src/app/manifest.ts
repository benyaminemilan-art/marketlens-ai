import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MarketLens AI", short_name: "MarketLens", start_url: "/capture", display: "standalone",
    background_color: "#f5f6f8", theme_color: "#0f1e3d",
    icons: [192, 512].map((s) => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })),
  };
}
