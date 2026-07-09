import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  server: { hmr: false, allowedHosts: ['credit-backend.tpcf-apps.cloud.vmw','react-frontend-app.tpcf-apps.cloud.vmw', '.tpcf-apps.cloud.vmw', 'all' , 'backend.apps.internal'] , port: 8080, proxy: { "/api": { target: "http://credit-backend.apps.internal:8080", changeOrigin: true } } },
});
