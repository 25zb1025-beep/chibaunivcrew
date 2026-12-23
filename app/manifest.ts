import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "千葉大学体育会漕艇部（ボート部）",
    short_name: "千葉大学漕艇部",
    description:
      "1924年創部、千葉大学体育会漕艇部（千葉大学ボート部）の公式ホームページ。",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f0e6",
    theme_color: "#7a2332",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
