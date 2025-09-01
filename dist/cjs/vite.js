"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViteAliasToConfigPlugin = ViteAliasToConfigPlugin;
const configGenerator_js_1 = __importDefault(require("./configGenerator.js"));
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
function ViteAliasToConfigPlugin(options = {}) {
    const generator = new configGenerator_js_1.default(options);
    return {
        name: "vite-plugin-alias-to-config",
        /**
         * Vite 配置解析钩子
         * @param config - Vite 配置对象
         */
        configResolved(config) {
            var _a;
            try {
                // 获取 vite 配置中的别名（兼容对象或数组）
                const alias = ((_a = config.resolve) === null || _a === void 0 ? void 0 : _a.alias) || {};
                // 生成或更新 jsconfig.json
                generator.generateConfig(alias);
            }
            catch (error) {
                console.error("ViteAliasToConfigPlugin error:", error);
            }
        },
    };
}
exports.default = ViteAliasToConfigPlugin;
