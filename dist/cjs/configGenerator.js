"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
/**
 * 配置生成器类 - 负责将打包工具的别名配置转换为 jsconfig.json/tsconfig.json 文件的paths
 * 支持 Webpack 和 Vite 的别名配置自动同步
 */
class ConfigGenerator {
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
    // 在构造函数中添加智能检测逻辑
    constructor(options = {}) {
        // 智能检测配置文件类型
        this.detectConfigType = () => {
            const tsconfigPath = path_1.default.resolve(process.cwd(), "tsconfig.json");
            const jsconfigPath = path_1.default.resolve(process.cwd(), "jsconfig.json");
            if (fs_1.default.existsSync(tsconfigPath)) {
                return { type: "tsconfig", path: tsconfigPath };
            }
            return { type: "jsconfig", path: jsconfigPath };
        };
        const detected = this.detectConfigType();
        this.options = {
            enable: true,
            configPath: options.configPath || detected.path,
            // 自定义baseUrl
            baseUrl: options.baseUrl || ".",
            // 排除的别名（不需要同步到jsconfig的别名）
            excludeAlias: options.excludeAlias || [],
            excludeAliasReg: options.excludeAliasReg || null,
            excludeAliasPathReg: options.excludeAliasPathReg || null,
            needExtend: false,
            ...options,
        };
    }
    /**
     * 构建内存中的目标配置（无副作用，不写盘）
     * - 归一化别名 -> 计算 paths -> 合并配置
     * @param packAlias 打包工具的别名配置（兼容 Webpack/Vite 多形态）
     */
    buildConfig(packAlias) {
        // 读取现有jsconfig/tsconfig.json（如果存在）
        let existingConfig = {};
        if (fs_1.default.existsSync(this.options.configPath)) {
            const configContent = fs_1.default.readFileSync(this.options.configPath, "utf8");
            existingConfig = JSON.parse(configContent);
        }
        // 转换pack别名为jsconfig paths格式（内部做归一化）
        const jsconfigPaths = this.convertpackAliasToJSConfigPaths(packAlias);
        // 智能合并配置（以用户配置优先）
        const mergedConfig = this.mergeConfigs(existingConfig, {
            compilerOptions: {
                baseUrl: this.options.baseUrl,
                paths: jsconfigPaths,
            },
        });
        return { mergedConfig, jsconfigPaths };
    }
    /**
     * 生成或更新jsconfig.json（带写盘逻辑）
     * - 如无变更则跳过写盘，减少 IO
     * @param packAlias 打包工具的别名配置（兼容 Webpack/Vite 多形态）
     */
    generateConfig(packAlias) {
        if (!this.options.enable) {
            return;
        }
        try {
            // 构建目标配置（不改动磁盘）
            const { mergedConfig, jsconfigPaths } = this.buildConfig(packAlias);
            // 序列化为字符串
            const nextContent = JSON.stringify(mergedConfig, null, 2);
            // 若现有文件内容一致，则跳过写盘
            if (fs_1.default.existsSync(this.options.configPath)) {
                const prev = fs_1.default.readFileSync(this.options.configPath, "utf8");
                if (prev === nextContent) {
                    console.log(`[aliasToConfigPlugin] : 📁 Configuration unchanged, skipping write: ${this.options.configPath}`);
                    return;
                }
            }
            // 写入更新后的配置
            fs_1.default.writeFileSync(this.options.configPath, nextContent, "utf8");
            console.log(`[aliasToConfigPlugin] : 📁 Config file: ${this.options.configPath}`);
            console.log(`[aliasToConfigPlugin] : 🔗 Synced aliases count: ${Object.keys(jsconfigPaths).length}`);
            if (this.options.needExtend) {
                // 生成 jsconfig-extend.json（容错处理）
                try {
                    // 从配置文件所在目录读取 package.json
                    const projectDir = path_1.default.dirname(this.options.configPath);
                    const pkgPath = path_1.default.resolve(projectDir, "package.json");
                    const packageName = fs_1.default.existsSync(pkgPath)
                        ? JSON.parse(fs_1.default.readFileSync(pkgPath, "utf8")).name
                        : null;
                    if (!packageName) {
                        console.warn(`[aliasToConfigPlugin] : ⚠️ package.json not found or missing name field, skipping jsconfig-extend.json generation`);
                    }
                    else {
                        const clone_mergedConfig = JSON.parse(JSON.stringify(mergedConfig));
                        for (const item in clone_mergedConfig.compilerOptions.paths) {
                            const itemVal = clone_mergedConfig.compilerOptions.paths[item];
                            // 仅替换以 ./ 开头且不是 ./node_modules 的路径，保持原有逻辑
                            if (itemVal[0].startsWith("./") &&
                                !itemVal[0].startsWith("./node_modules")) {
                                clone_mergedConfig.compilerOptions.paths[item] = [
                                    itemVal[0].replace("./", `node_modules/${packageName}/`),
                                ];
                            }
                        }
                        const extendPath = path_1.default.resolve(projectDir, "jsconfig-extend.json");
                        fs_1.default.writeFileSync(extendPath, JSON.stringify(clone_mergedConfig, null, 2), "utf8");
                        console.log(`[aliasToConfigPlugin] : 📁 Extended config file "jsconfig-extend.json" generated`);
                    }
                }
                catch (e) {
                    console.warn(`[aliasToConfigPlugin] : ⚠️ Failed to generate jsconfig-extend.json:`, e.message);
                }
            }
        }
        catch (error) {
            console.error(`❌ ${this.detectConfigType().type} generation failed:`, error.message);
        }
    }
    /**
     * 归一化别名输入
     * - 支持三种输入形态：Webpack 对象、Vite 对象、Vite 数组
     * - 对于 find 为正则的项，将跳过并给出警告（paths 不支持）
     */
    normalizeAlias(packAlias) {
        const map = {};
        // 数组形式（Vite）
        if (Array.isArray(packAlias)) {
            packAlias.forEach((item) => {
                // RegExp 不可转为 jsconfig/tsconfig paths，直接跳过并警告
                if (item && typeof item.find !== "string") {
                    console.warn(`[aliasToConfigPlugin] : ⚠️ Skipping regex alias item: ${String(item.find)}`);
                    return;
                }
                const key = item.find;
                map[key] = item.replacement;
            });
            return map;
        }
        // 对象形式（Webpack/Vite）- 移除不安全的any断言
        Object.entries(packAlias).forEach(([alias, aliasPath]) => {
            // 类型安全的处理方式
            if (typeof aliasPath === 'string') {
                map[alias] = aliasPath;
            }
            else if (Array.isArray(aliasPath)) {
                map[alias] = aliasPath;
            }
            else {
                map[alias] = String(aliasPath);
            }
        });
        return map;
    }
    /**
     * 将pack别名转换为jsconfig paths格式
     * - 内部自动做别名归一化与路径标准化
     * - 完整支持Webpack数组形式别名，保留所有fallback路径
     * - 自动过滤无效路径（空字符串等）
     * @param packAlias pack别名对象（兼容多形态：Webpack对象、Vite对象、Vite数组）
     * @returns jsconfig paths对象，每个别名对应一个字符串数组
     */
    convertpackAliasToJSConfigPaths(packAlias) {
        const normalized = this.normalizeAlias(packAlias);
        const paths = {};
        Object.entries(normalized).forEach(([alias, aliasPath]) => {
            // 跳过排除的别名
            if (this.options.excludeAlias.includes(alias) ||
                (this.options.excludeAliasReg &&
                    this.options.excludeAliasReg.test(alias))) {
                return;
            }
            // 处理路径 - 支持字符串和字符串数组（Webpack 可为数组）
            let targetPaths;
            if (Array.isArray(aliasPath)) {
                // Webpack 支持数组形式的别名，保留完整数组以支持fallback机制
                targetPaths = aliasPath.filter((path) => path && path.trim() !== "");
                if (targetPaths.length === 0) {
                    return; // 如果数组为空或只包含空字符串，跳过此别名
                }
            }
            else {
                targetPaths = [aliasPath];
            }
            // 处理每个路径并过滤排除的路径
            const validPaths = [];
            const validWildcardPaths = [];
            targetPaths.forEach((targetPath) => {
                // 跳过排除的路径
                if (this.options.excludeAliasPathReg &&
                    this.options.excludeAliasPathReg.test(targetPath)) {
                    return;
                }
                // 处理路径
                let relativePath;
                if (path_1.default.isAbsolute(targetPath)) {
                    // 转换绝对路径为相对路径
                    relativePath = path_1.default.relative(process.cwd(), targetPath);
                }
                else {
                    relativePath = targetPath;
                }
                // 标准化路径分隔符（Windows兼容）
                relativePath = relativePath.replace(/\\/g, "/");
                // 确保路径以./或../开头
                if (!relativePath.startsWith("./") && !relativePath.startsWith("../")) {
                    relativePath = "./" + relativePath;
                }
                validPaths.push(relativePath);
                validWildcardPaths.push((relativePath + "/*").replace(/\\/g, "/"));
            });
            // 只有当存在有效路径时才添加到paths中
            if (validPaths.length > 0) {
                // jsconfig需要通配符匹配
                paths[alias] = validPaths;
                paths[alias + "/*"] = validWildcardPaths;
            }
        });
        return paths;
    }
    /**
     * 智能合并配置，保护用户自定义设置（用户优先）
     * @param existingConfig 现有配置
     * @param newConfig 新配置
     * @returns 合并后的配置
     */
    mergeConfigs(existingConfig, newConfig) {
        const merged = { ...existingConfig };
        // 确保compilerOptions存在
        if (!merged.compilerOptions) {
            merged.compilerOptions = {};
        }
        // 合并compilerOptions
        if (newConfig.compilerOptions) {
            Object.entries(newConfig.compilerOptions).forEach(([key, value]) => {
                if (key === "paths") {
                    // 用户配置优先（用户覆盖插件生成项）
                    merged.compilerOptions.paths = {
                        ...value, // 先放插件生成
                        ...merged.compilerOptions.paths, // 再放用户已有
                    };
                }
                else if (key === "baseUrl") {
                    // 只有在用户没有设置baseUrl时才使用默认值
                    if (!merged.compilerOptions.baseUrl) {
                        merged.compilerOptions.baseUrl = value;
                    }
                }
                else {
                    // 其他配置项：用户配置优先
                    if (merged.compilerOptions[key] === undefined) {
                        merged.compilerOptions[key] = value;
                    }
                }
            });
        }
        return merged;
    }
}
exports.default = ConfigGenerator;
