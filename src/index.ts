import ConfigGenerator from "./configGenerator";
import type {
  ConfigGeneratorOptions,
  WebpackCompiler,
  ViteConfig,
} from "./types";

/**
 * Webpack 插件类：将Webpack别名转换为 jsconfig/tsconfig 路径配置
 */
export class WebpackAliasToConfigPlugin extends ConfigGenerator {
  apply(compiler: WebpackCompiler) {
    // 在webpack初始化完成后执行
    compiler.hooks.afterEnvironment.tap("WebpackJSConfigPlugin", () => {
      this.generateConfig(compiler.options.resolve.alias);
    });
  }
}

/**
 * Vite 插件函数：将Vite别名转换为 jsconfig/tsconfig 路径配置
 * @param options - 配置生成器选项
 * @returns Vite 插件对象
 */
export function ViteAliasToConfigPlugin(options: ConfigGeneratorOptions = {}) {
  const generator = new ConfigGenerator(options);

  return {
    name: "vite-plugin-alias-to-config",

    /**
     * Vite 配置解析钩子
     * @param config - Vite 配置对象
     */
    configResolved(config: ViteConfig): void {
      try {
        // 获取 vite 配置中的别名（兼容对象或数组）
        const alias = config.resolve?.alias || {};

        // 生成或更新 jsconfig.json
        generator.generateConfig(alias);
      } catch (error) {
        console.error("ViteAliasToConfigPlugin error:", error);
      }
    },
  };
}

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
