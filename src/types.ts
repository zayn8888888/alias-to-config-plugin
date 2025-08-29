/**
 * 配置生成器选项接口
 * 用于配置别名到 jsconfig.json 的转换行为
 */
export interface ConfigGeneratorOptions {
  /**
   * 是否启用插件
   * @default true
   */
  enable?: boolean;

  /**
   * jsconfig.json文件路径
   * @default path.resolve(process.cwd(), "jsconfig.json") | path.resolve(process.cwd(), "tsconfig.json")
   * @example "./jsconfig.json"
   */
  configPath?: string;

  /**
   * 自定义baseUrl，相对于项目根目录
   * @default "."
   * @example "src"
   */
  baseUrl?: string;

  /**
   * 排除的别名数组（不需要同步到jsconfig的别名）
   * @default []
   * @example ["@types", "@test"]
   */
  excludeAlias?: string[];

  /**
   * 排除别名的正则表达式
   * @default null
   * @example /^@test/
   */
  excludeAliasReg?: RegExp | null;

  /**
   * 排除路径的正则表达式
   * @default null
   * @example /^@test/
   */
  excludeAliasPathReg?: RegExp | null;

  /**
   * 是否需要生成jsconfig-extend.json 文件 开发库时可提供给使用方通过extend给出类型提示
   * @default false
   */
  needExtend?: boolean;
}

// Webpack别名配置类型
export interface WebpackAlias {
  [key: string]: string | string[];
}

// Vite别名配置（对象形式）
export interface ViteAlias {
  [key: string]: string;
}

/**
 * Vite别名项（数组形式）
 * - find 可以为字符串或正则（正则将被跳过，因为 jsconfig/tsconfig paths 不支持）
 * - replacement 为字符串路径
 */
export interface ViteAliasItem {
  find: string | RegExp;
  replacement: string;
}

// Vite别名配置（数组形式）
export type ViteAliasArray = ViteAliasItem[];

/**
 * 统一的别名入参类型：兼容 Webpack 对象、Vite 对象、Vite 数组三种形式
 */
export type AliasInput = WebpackAlias | ViteAlias | ViteAliasArray;

// JSConfig路径配置类型
export interface JSConfigPaths {
  [key: string]: string[];
}

// JSConfig配置结构
export interface JSConfig {
  compilerOptions?: {
    baseUrl?: string;
    paths?: JSConfigPaths;
    [key: string]: any;
  };
  [key: string]: any;
}

// Webpack编译器类型（简化版）
export interface WebpackCompiler {
  hooks: {
    afterEnvironment: {
      tap: (name: string, callback: () => void) => void;
    };
  };
  options: {
    resolve: {
      alias: WebpackAlias;
    };
  };
}

// Vite配置类型（简化版）— 兼容对象或数组形式
export interface ViteConfig {
  resolve: {
    alias: ViteAlias | ViteAliasArray;
  };
}

// Vite插件接口
export interface VitePlugin {
  name: string;
  configResolved: (config: ViteConfig) => void;
}
