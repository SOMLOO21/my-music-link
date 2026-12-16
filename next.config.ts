import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permet de tester depuis un téléphone sur le même Wi-Fi (http://<IP de l'ordinateur>:3000).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
};

export default nextConfig;
