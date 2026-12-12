/**
 * next 重定向目标白名单：只接受站内绝对路径。
 * `//host` 与 `/\host` 都会被浏览器按协议相对地址解析（`\` 视同 `/`），一并拒绝。
 */
export function isSafeNextPath(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  );
}
