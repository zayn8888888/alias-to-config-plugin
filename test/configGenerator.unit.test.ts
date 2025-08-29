import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import ConfigGenerator from "../src/configGenerator";
import type { JSConfig } from "../src/types";

describe("ConfigGenerator - 单元测试", () => {
  let tmpDir: string;
  let configPath: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "alias-to-config-unit-"));
    configPath = path.join(tmpDir, "jsconfig.json");
  });

  it("convertpackAliasToJSConfigPaths: 兼容 Vite 对象形式", () => {
    const gen = new ConfigGenerator({ configPath });
    const paths = gen.convertpackAliasToJSConfigPaths({
      "@": "src",
      "~": "lib",
    });
    expect(paths["@"]).toEqual(["./src"]);
    expect(paths["@/*"]).toEqual(["./src/*"]);
    expect(paths["~"]).toEqual(["./lib"]);
    expect(paths["~/*"]).toEqual(["./lib/*"]);
  });

  it("convertpackAliasToJSConfigPaths: 兼容 Vite 数组形式，正则 find 跳过并告警", () => {
    const gen = new ConfigGenerator({ configPath });
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const paths = gen.convertpackAliasToJSConfigPaths([
      { find: "@", replacement: "src" },
      { find: /^re/, replacement: "skip" }, // 正则项将跳过
    ]);
    expect(paths["@"]).toEqual(["./src"]);
    expect(paths["@/*"]).toEqual(["./src/*"]);
    expect(Object.keys(paths)).not.toContain("/^re/");
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it("convertpackAliasToJSConfigPaths: 兼容绝对路径并标准化为相对路径", () => {
    const gen = new ConfigGenerator({ configPath });
    const abs = path.resolve(process.cwd(), "src");
    const paths = gen.convertpackAliasToJSConfigPaths({ "@": abs });
    expect(paths["@"]).toEqual(["./src"]);
    expect(paths["@/*"]).toEqual(["./src/*"]);
  });

  it("mergeConfigs: 用户配置优先覆盖插件生成 paths", () => {
    const gen = new ConfigGenerator({ configPath });
    const existing: JSConfig = {
      compilerOptions: {
        paths: { "@": ["./user-src"], "@/*": ["./user-src/*"] },
      },
    };
    const merged = gen.mergeConfigs(existing, {
      compilerOptions: {
        paths: { "@": ["./gen-src"], "@/*": ["./gen-src/*"] },
      },
    });
    // 期望用户覆盖插件
    expect(merged?.compilerOptions?.paths?.["@"]?.[0]).toBe("./user-src");
    expect(merged?.compilerOptions?.paths?.["@/*"]?.[0]).toBe("./user-src/*");
  });

  it("buildConfig: 生成合并后的配置（无副作用）", () => {
    const gen = new ConfigGenerator({ configPath, baseUrl: "src" });
    const { mergedConfig, jsconfigPaths } = gen.buildConfig({ "@": "src" });
    expect(mergedConfig.compilerOptions?.baseUrl).toBe("src");
    expect(jsconfigPaths["@"]).toEqual(["./src"]);
  });

  it("generateConfig: 无变更不写盘（第二次调用跳过写入）", () => {
    const gen = new ConfigGenerator({ configPath });
    const writeSpy = vi.spyOn(fs, "writeFileSync");
    gen.generateConfig({ "@": "src" }); // 第一次会写入
    gen.generateConfig({ "@": "src" }); // 第二次应跳过
    // 写入次数应为 1
    expect(writeSpy.mock.calls.length).toBe(1);
    writeSpy.mockRestore();
  });

  it("needExtend: 缺少 package.json name 时跳过并告警，不抛错", () => {
    const gen = new ConfigGenerator({ configPath, needExtend: true });
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    gen.generateConfig({ "@": "src" });
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  // 新增：Webpack数组别名支持测试
  it("convertpackAliasToJSConfigPaths: 支持Webpack数组形式别名（完整fallback机制）", () => {
    const gen = new ConfigGenerator({ configPath });
    const paths = gen.convertpackAliasToJSConfigPaths({
      "@": ["src", "lib", "fallback"],
      "~": ["components", "shared"]
    });
    
    // 验证数组别名被完整保留
    expect(paths["@"]).toEqual(["./src", "./lib", "./fallback"]);
    expect(paths["@/*"]).toEqual(["./src/*", "./lib/*", "./fallback/*"]);
    expect(paths["~"]).toEqual(["./components", "./shared"]);
    expect(paths["~/*"]).toEqual(["./components/*", "./shared/*"]);
  });

  it("convertpackAliasToJSConfigPaths: 过滤数组别名中的空字符串和无效路径", () => {
    const gen = new ConfigGenerator({ configPath });
    const paths = gen.convertpackAliasToJSConfigPaths({
      "@": ["src", "", "lib", "   ", "valid"],
      "~": ["", "   "] // 全部无效
    });
    
    // 验证空字符串被过滤
    expect(paths["@"]).toEqual(["./src", "./lib", "./valid"]);
    expect(paths["@/*"]).toEqual(["./src/*", "./lib/*", "./valid/*"]);
    
    // 全部无效的别名应该被跳过
    expect(paths["~"]).toBeUndefined();
    expect(paths["~/*"]).toBeUndefined();
  });

  it("convertpackAliasToJSConfigPaths: 混合字符串和数组别名", () => {
    const gen = new ConfigGenerator({ configPath });
    const paths = gen.convertpackAliasToJSConfigPaths({
      "@": "src", // 字符串形式
      "~": ["components", "shared"], // 数组形式
      "#": ["utils"] // 单元素数组
    });
    
    // 验证混合形式正确处理
    expect(paths["@"]).toEqual(["./src"]);
    expect(paths["@/*"]).toEqual(["./src/*"]);
    expect(paths["~"]).toEqual(["./components", "./shared"]);
    expect(paths["~/*"]).toEqual(["./components/*", "./shared/*"]);
    expect(paths["#"]).toEqual(["./utils"]);
    expect(paths["#/*"]).toEqual(["./utils/*"]);
  });

  it("convertpackAliasToJSConfigPaths: 数组别名中的绝对路径标准化", () => {
    const gen = new ConfigGenerator({ configPath });
    const abs1 = path.resolve(process.cwd(), "src");
    const abs2 = path.resolve(process.cwd(), "lib");
    const paths = gen.convertpackAliasToJSConfigPaths({
      "@": [abs1, "relative", abs2]
    });
    
    // 验证绝对路径被正确转换为相对路径
    expect(paths["@"]).toEqual(["./src", "./relative", "./lib"]);
    expect(paths["@/*"]).toEqual(["./src/*", "./relative/*", "./lib/*"]);
  });

  it("convertpackAliasToJSConfigPaths: 数组别名配合excludeAliasPathReg过滤", () => {
    const gen = new ConfigGenerator({ 
      configPath, 
      excludeAliasPathReg: /test/ 
    });
    const paths = gen.convertpackAliasToJSConfigPaths({
      "@": ["src", "test-dir", "lib", "test-utils"]
    });
    
    // 验证匹配正则的路径被过滤
    expect(paths["@"]).toEqual(["./src", "./lib"]);
    expect(paths["@/*"]).toEqual(["./src/*", "./lib/*"]);
  });
});
