import type { ConfigGeneratorOptions, ViteConfig } from "./types";
/**
 * Vite 插件函数：将Vite别名转换为 jsconfig/tsconfig 路径配置
 * @param {Object} options - 配置生成器选项
 * @param options.enable 是否启用插件 默认为true
 * @param options.configPath jsconfig.json文件路径 默认为项目根目录下的jsconfig.json
 * @param options.baseUrl 自定义baseUrl
 * @param options.excludeAlias 排除的别名（不需要同步到jsconfig的别名）
 * @param options.excludeAliasReg 排除的别名正则表达式
 * @param options.excludeAliasPathReg 排除的路径正则表达式
 * @param options.needExtend 是否需要生成jsconfig-extend.json
 * @returns Vite 插件对象
 */
declare function ViteAliasToConfigPlugin(options?: ConfigGeneratorOptions): {
    name: string;
    /**
     * Vite 配置解析钩子
     * @param config - Vite 配置对象
     */
    configResolved(config: ViteConfig): void;
};
export type * from "./types";
export default ViteAliasToConfigPlugin;
export { ViteAliasToConfigPlugin };
//# sourceMappingURL=vite.d.ts.map