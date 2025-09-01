import type { WebpackCompiler } from "./types";
import ConfigGenerator from "./configGenerator.js";

/**
 * Webpack 插件类：将Webpack别名转换为 jsconfig/tsconfig 路径配置
 */
class WebpackAliasToConfigPlugin extends ConfigGenerator {
  apply(compiler: WebpackCompiler) {
    // 在webpack初始化完成后执行
    compiler.hooks.afterEnvironment.tap("WebpackJSConfigPlugin", () => {
      this.generateConfig(compiler.options.resolve.alias);
    });
  }
}

// 导出类型定义供外部使用
export type * from "./types";
export default WebpackAliasToConfigPlugin;
export { WebpackAliasToConfigPlugin };
