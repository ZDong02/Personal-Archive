/**
 * 注册限流的进程内滑动窗口（D-019）。
 * serverless 多实例下是尽力而为的第一道闸，与 signUpAction 的全局 DB 配额配合使用。
 * key 只存内存、不落盘不写日志；窗口 1 小时。
 */
const WINDOW_MS = 60 * 60 * 1000;

const hits = new Map<string, number[]>();

/** 该 key 在窗口内是否已达上限；未达上限时记录本次尝试。now 可注入以便测试。 */
export function signupThrottled(key: string, limit: number, now: number = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);

  // 顺手回收完全过期的 key，避免长期运行下 Map 无界增长。
  if (hits.size > 1000) {
    for (const [entryKey, times] of hits) {
      if (times.every((time) => now - time >= WINDOW_MS)) hits.delete(entryKey);
    }
  }
  return false;
}

/** 测试辅助：清空指定 key 或全部状态。 */
export function resetSignupThrottle(key?: string): void {
  if (key) {
    hits.delete(key);
  } else {
    hits.clear();
  }
}
