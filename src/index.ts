export * from "./webpack.js";
export * from "./vite.js";

// 导出类型定义供外部使用
export type {
  ConfigGeneratorOptions,
  WebpackAlias,
  ViteAlias,
  JSConfigPaths,
  JSConfig,
  WebpackCompiler,
  ViteConfig,
} from "./types";
