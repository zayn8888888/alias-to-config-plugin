import { describe, it, expect, beforeEach } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { WebpackAliasToConfigPlugin } from "../src/index";

describe("WebpackAliasToConfigPlugin - 集成测试", () => {
  let tmpDir: string;
  let configPath: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "alias-to-config-wp-"));
    configPath = path.join(tmpDir, "jsconfig.json");
  });

  it("在 afterEnvironment 阶段生成配置文件", () => {
    const plugin = new WebpackAliasToConfigPlugin({ configPath });

    // 构造简化版 compiler
    const hooks: any = {
      afterEnvironment: {
        tap: (_: string, cb: () => void) => cb(),
      },
    };
    const compiler: any = {
      hooks,
      options: {
        resolve: {
          alias: {
            "@": "src",
          },
        },
      },
    };

    plugin.apply(compiler);
    const out = JSON.parse(fs.readFileSync(configPath, "utf8"));
    expect(out.compilerOptions.paths["@"]).toEqual(["./src"]);
    expect(out.compilerOptions.paths["@/*"]).toEqual(["./src/*"]);
  });
});
