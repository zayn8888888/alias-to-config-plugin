import { describe, it, expect } from "vitest";
import ConfigGenerator from "../src/configGenerator";

describe("性能测试（大规模别名）", () => {
  it("处理 1500 个别名应在合理时间内完成（< 1000ms）", () => {
    const gen = new ConfigGenerator({ configPath: "noop.json" });
    const bigAlias: Record<string, string> = {};
    for (let i = 0; i < 1500; i++) {
      bigAlias[`@a${i}`] = `src/a${i}`;
    }
    const start = Date.now();
    const res = gen.buildConfig(bigAlias);
    const elapsed = Date.now() - start;
    expect(Object.keys(res.jsconfigPaths).length).toBe(1500 * 2); // 包含 /* 项
    expect(elapsed).toBeLessThan(1000);
  });
});
