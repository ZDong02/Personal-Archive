import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": root,
    },
  },
  test: {
    environment: "node",
    // RLS 用例依赖真实项目凭据，由 npm run test:rls 单独运行（缺配置即退出码 1，CI 必跑门槛）；
    // npm test 只跑无外部依赖的单元测试。
    include: ["tests/**/*.test.ts"],
  },
});
