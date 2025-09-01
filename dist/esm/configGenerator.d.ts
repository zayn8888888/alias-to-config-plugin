import { ConfigGeneratorOptions, JSConfigPaths, JSConfig, AliasInput } from "./types";
/**
 * 配置生成器类 - 负责将打包工具的别名配置转换为 jsconfig.json/tsconfig.json 文件的paths
 * 支持 Webpack 和 Vite 的别名配置自动同步
 */
export default class ConfigGenerator {
    private options;
    /**
     * 构造函数
     * @param options 配置选项
     * @param options.enable 是否启用插件 默认为true
     * @param options.configPath jsconfig.json文件路径 默认为项目根目录下的jsconfig.json
     * @param options.baseUrl 自定义baseUrl
     * @param options.excludeAlias 排除的别名（不需要同步到jsconfig的别名）
     * @param options.excludeAliasReg 排除的别名正则表达式
     * @param options.excludeAliasPathReg 排除的路径正则表达式
     * @param options.needExtend 是否需要生成jsconfig-extend.json
     */
    constructor(options?: ConfigGeneratorOptions);
    detectConfigType: () => {
        type: string;
        path: string;
    };
    /**
     * 构建内存中的目标配置（无副作用，不写盘）
     * - 归一化别名 -> 计算 paths -> 合并配置
     * @param packAlias 打包工具的别名配置（兼容 Webpack/Vite 多形态）
     */
    buildConfig(packAlias: AliasInput): {
        mergedConfig: JSConfig;
        jsconfigPaths: JSConfigPaths;
    };
    /**
     * 生成或更新jsconfig.json（带写盘逻辑）
     * - 如无变更则跳过写盘，减少 IO
     * @param packAlias 打包工具的别名配置（兼容 Webpack/Vite 多形态）
     */
    generateConfig(packAlias: AliasInput): void;
    /**
     * 归一化别名输入
     * - 支持三种输入形态：Webpack 对象、Vite 对象、Vite 数组
     * - 对于 find 为正则的项，将跳过并给出警告（paths 不支持）
     */
    private normalizeAlias;
    /**
     * 将pack别名转换为jsconfig paths格式
     * - 内部自动做别名归一化与路径标准化
     * - 完整支持Webpack数组形式别名，保留所有fallback路径
     * - 自动过滤无效路径（空字符串等）
     * @param packAlias pack别名对象（兼容多形态：Webpack对象、Vite对象、Vite数组）
     * @returns jsconfig paths对象，每个别名对应一个字符串数组
     */
    convertpackAliasToJSConfigPaths(packAlias: AliasInput): JSConfigPaths;
    /**
     * 智能合并配置，保护用户自定义设置（用户优先）
     * @param existingConfig 现有配置
     * @param newConfig 新配置
     * @returns 合并后的配置
     */
    mergeConfigs(existingConfig: JSConfig, newConfig: JSConfig): JSConfig;
}
//# sourceMappingURL=configGenerator.d.ts.map