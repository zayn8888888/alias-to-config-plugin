# alias-to-config-plugin

[English](README.md) | [中文](README-CN.md)

自动将 Webpack/Vite 别名配置转换为 jsconfig.json/tsconfig.json 路径映射的插件。

## 🎯 核心功能

- **自动同步别名**: 自动将 Webpack/Vite 别名配置转换为 jsconfig.json/tsconfig.json 路径映射
- **智能检测**: 智能检测使用 jsconfig.json 还是 tsconfig.json
- **多格式支持**: 兼容 Webpack 对象格式、Vite 对象格式和 Vite 数组格式
- **灵活过滤**: 支持使用正则表达式排除特定别名或路径
- **性能优化**: 配置无变更时跳过文件写入
- **TypeScript 就绪**: 完整的 TypeScript 支持和类型定义
- **零配置**: 开箱即用，具有合理的默认设置

## 📦 安装

```bash
npm install alias-to-config-plugin --save-dev
```

或使用 yarn：

```bash
yarn add alias-to-config-plugin --dev
```

或使用 pnpm：

```bash
pnpm add alias-to-config-plugin --dev
```

## 🚀 使用方法

### 导入方式

您可以使用不同的方式导入插件：

#### 方式一：命名导入（推荐）
```javascript
import { ViteAliasToConfigPlugin, WebpackAliasToConfigPlugin } from "alias-to-config-plugin";
```

#### 方式二：子路径导入
```javascript
// Vite 插件
import ViteAliasToConfigPlugin from "alias-to-config-plugin/vite";

// Webpack 插件
import WebpackAliasToConfigPlugin from "alias-to-config-plugin/webpack";
```

#### 方式三：CommonJS（Webpack）
```javascript
const { WebpackAliasToConfigPlugin } = require("alias-to-config-plugin");
// 或者
const WebpackAliasToConfigPlugin = require("alias-to-config-plugin/webpack");
```

### Vite 插件

```javascript
// vite.config.js
import { defineConfig } from "vite";
import createAliasToConfigPlugin from "alias-to-config-plugin/vite";

export default defineConfig({
  plugins: [
    createAliasToConfigPlugin({
      // 可选：自定义 jsconfig.json 路径
      configPath: "./jsconfig.json",
      // 可选：自定义 baseUrl
      baseUrl: ".",
      // 可选：排除特定别名
      excludeAlias: ["@test", "@mock"],
      // 可选：排除匹配正则的别名
      excludeAliasReg: /^@test/,
      // 可选：排除匹配正则的路径
      excludeAliasPathReg: /node_modules/,
    }),
  ],
  resolve: {
    alias: {
      "@": "./src",
      "@components": "./src/components",
      "@utils": "./src/utils",
    },
  },
});
```

### Webpack 插件

```javascript
// webpack.config.js
const { WebpackAliasToConfigPlugin } = require("alias-to-config-plugin");

module.exports = {
  plugins: [
    new WebpackAliasToConfigPlugin({
      configPath: "./jsconfig.json",
      baseUrl: ".",
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@components": path.resolve(__dirname, "src/components"),
    },
  },
};
```

### 独立使用

```javascript
import ConfigGenerator from "alias-to-config-plugin/configGenerator";

const generator = new ConfigGenerator({
  configPath: "./jsconfig.json",
  baseUrl: ".",
});

// 从别名对象生成配置
generator.generateConfig({
  "@": "./src",
  "@components": "./src/components",
});
```

## 📋 配置选项

| 选项                  | 类型       | 默认值   | 描述                                  |
| --------------------- | ---------- | -------- | ------------------------------------- |
| `enable`              | `boolean`  | `true`   | 启用/禁用插件                         |
| `configPath`          | `string`   | 自动检测 | jsconfig.json 或 tsconfig.json 的路径 |
| `baseUrl`             | `string`   | `"."`    | 路径解析的基础 URL                    |
| `excludeAlias`        | `string[]` | `[]`     | 要排除的别名名称数组                  |
| `excludeAliasReg`     | `RegExp`   | `null`   | 排除别名的正则表达式模式              |
| `excludeAliasPathReg` | `RegExp`   | `null`   | 排除路径的正则表达式模式              |
| `needExtend`          | `boolean`  | `false`  | 为库开发生成 jsconfig-extend.json     |

## 🔧 工作原理

1. **检测**: 自动检测使用 `jsconfig.json` 还是 `tsconfig.json`
2. **标准化**: 将各种别名格式（Webpack 对象、Vite 对象/数组）转换为统一格式
3. **路径映射**: 将别名转换为 jsconfig/tsconfig 路径映射
4. **智能合并**: 与现有配置合并，保留用户设置
5. **优化**: 配置无变更时跳过文件写入

## 💡 示例

### 输入别名配置

```javascript
// Vite/Webpack 别名
{
  '@': './src',
  '@components': './src/components',
  '@utils': './src/utils',
  '@assets': './src/assets'
}
```

### 生成的 jsconfig.json

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@": ["./src"],
      "@/*": ["./src/*"],
      "@components": ["./src/components"],
      "@components/*": ["./src/components/*"],
      "@utils": ["./src/utils"],
      "@utils/*": ["./src/utils/*"],
      "@assets": ["./src/assets"],
      "@assets/*": ["./src/assets/*"]
    }
  }
}
```

## 🎨 高级用法

### 排除特定别名

```javascript
ViteAliasToConfigPlugin({
  excludeAlias: ["@test", "@mock"],
  excludeAliasReg: /^@(test|mock)/,
  excludeAliasPathReg: /node_modules/,
});
```

### 库开发

```javascript
ViteAliasToConfigPlugin({
  needExtend: true, // 为使用者生成 jsconfig-extend.json 以extend 获取提示
});
```

## 🔗 兼容性

- **Node.js**: >= 14.0.0

## 📊 性能

- **快速**: 针对拥有 1500+ 别名的大型代码库进行了优化
- **高效**: 跳过不必要的文件写入
- **内存友好**: 最小内存占用

## 🧪 测试

```bash
# 运行测试
npm test

# 运行测试并生成覆盖率报告
npm run test:coverage

# 运行性能测试
npm run test:run
```

## 📄 许可证

MIT License

## 🤝 贡献

欢迎贡献！请随时提交 Pull Request。

## 📞 支持

如果您有任何问题或疑问，请在 GitHub 上提交 issue。
