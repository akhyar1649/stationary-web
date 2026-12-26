import type { NextConfig } from 'next';
const config: NextConfig = { distDir: process.env.QA_DIST_DIR || ".next", poweredByHeader: false, images: { formats: ['image/webp'] } };
export default config;
