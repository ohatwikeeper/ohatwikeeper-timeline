import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // next dev が作業ツリーに指示ファイルを書き出さないようにする
  agentRules: false,
  experimental: { agentUpgrade: false },
  async rewrites() {
    return [
      {
        source: '/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})',
        destination: '/?date=:year-:month-:day',
      },
    ];
  },
};

export default nextConfig;
