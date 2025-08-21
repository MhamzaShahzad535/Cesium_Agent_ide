import { defineConfig } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig({
  define: { CESIUM_BASE_URL: JSON.stringify("/Cesium") },
  plugins: [
    viteStaticCopy({
      targets: [
        { src: "node_modules/cesium/Build/Cesium/Workers",    dest: "Cesium" },
        { src: "node_modules/cesium/Build/Cesium/ThirdParty", dest: "Cesium" },
        { src: "node_modules/cesium/Build/Cesium/Assets",     dest: "Cesium" },
        { src: "node_modules/cesium/Build/Cesium/Widgets",    dest: "Cesium" }
      ]
    })
  ],
  server: { port: 5173, strictPort: true },
  build: { sourcemap: true }
});
