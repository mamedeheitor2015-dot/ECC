import type { NextConfig } from 'next';
import path from 'node:path';

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  // O site mora dentro de um repositório que tem outro lockfile na raiz.
  turbopack: { root: path.resolve(import.meta.dirname) },
};

export default config;
