import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1];
const isUserOrOrganizationSite = repository?.endsWith('.github.io');

export default defineConfig({
  base:
    process.env.GITHUB_ACTIONS === 'true' && repository && !isUserOrOrganizationSite
      ? `/${repository}/`
      : '/',
  plugins: [react()],
  server: {
    port: 5173,
  },
});
