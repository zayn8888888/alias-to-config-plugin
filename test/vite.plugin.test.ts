import { describe, it, expect, beforeEach } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { ViteAliasToConfigPlugin } from "../src/index";

describe("ViteAliasToConfigPlugin - 集成测试", () => {
  let tmpDir: string;
  let configPath: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "alias-to-config-vite-"));
    configPath = path.join(tmpDir, "jsconfig.json");
  });

  it("对象形式 alias 生效并写入 jsconfig.json", () => {
    const plugin = ViteAliasToConfigPlugin({ configPath });
    plugin.configResolved({
      resolve: { alias: { "@": "src" } },
    } as any);
    const out = JSON.parse(fs.readFileSync(configPath, "utf8"));
    expect(out.compilerOptions.paths["@"]).toEqual(["./src"]);
    expect(out.compilerOptions.paths["@/*"]).toEqual(["./src/*"]);
  });

  it("数组形式 alias（含正则）生效：字符串项写入，正则项跳过", () => {
    const plugin = ViteAliasToConfigPlugin({ configPath });
    plugin.configResolved({
      resolve: {
        alias: [
          { find: "@", replacement: "src" },
          { find: /^x-/, replacement: "x" }, // 将跳过
        ],
      },
    } as any);
    const out = JSON.parse(fs.readFileSync(configPath, "utf8"));
    expect(out.compilerOptions.paths["@"]).toEqual(["./src"]);
    expect(out.compilerOptions.paths["@/*"]).toEqual(["./src/*"]);
    expect(Object.keys(out.compilerOptions.paths)).not.toContain("/^x-/");
  });
});
