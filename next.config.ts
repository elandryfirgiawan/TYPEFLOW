import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Semua fitur berjalan di browser, jadi hasil build cukup berupa berkas statis di folder out/.
  output: "export",
  images: { unoptimized: true },
  // Isi BASE_PATH jika situs berada di subfolder, misalnya /TYPEFLOW di GitHub Pages.
  basePath: process.env.BASE_PATH || "",
  // Jangan buat AGENTS.md otomatis di repositori.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
