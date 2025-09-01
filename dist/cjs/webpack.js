"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebpackAliasToConfigPlugin = void 0;
const configGenerator_js_1 = __importDefault(require("./configGenerator.js"));
/**
 * Webpack 插件类：将Webpack别名转换为 jsconfig/tsconfig 路径配置
 */
class WebpackAliasToConfigPlugin extends configGenerator_js_1.default {
    apply(compiler) {
        // 在webpack初始化完成后执行
        compiler.hooks.afterEnvironment.tap("WebpackJSConfigPlugin", () => {
            this.generateConfig(compiler.options.resolve.alias);
        });
    }
}
exports.WebpackAliasToConfigPlugin = WebpackAliasToConfigPlugin;
exports.default = WebpackAliasToConfigPlugin;
