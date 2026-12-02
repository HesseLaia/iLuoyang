import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? '',
  trailingSlash: true,
  outputFileTracingRoot: process.cwd(),
  output: 'export',
  images: { unoptimized: true },
  devIndicators: false,
};

export default function configure(phase: string): NextConfig {
  return {
    ...nextConfig,
    distDir: phase === 'phase-development-server' ? '.next-dev' : '.next-build',
  };
}
