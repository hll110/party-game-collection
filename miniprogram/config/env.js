/**
 * 环境与 API 配置（开发 / 体验 / 正式可在此切换）
 */
const ENV = {
  development: {
    baseUrl: 'http://localhost:9090/api',
    useLocalData: true
  },
  production: {
    baseUrl: 'https://your-api-domain.com/api',
    useLocalData: true
  }
};

// 微信开发者工具中为 development；正式发布前改为 production
const current = ENV.development;

module.exports = {
  baseUrl: current.baseUrl,
  useLocalData: current.useLocalData
};
