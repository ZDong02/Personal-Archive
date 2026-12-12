import { describe, expect, it } from "vitest";
import { resetSignupThrottle, signupThrottled } from "@/lib/auth/rate-limit";

const BASE = 1_700_000_000_000;

describe("signupThrottled", () => {
  it("窗口内达到上限后拒绝，窗口过期后放行", () => {
    resetSignupThrottle("a");
    for (let index = 0; index < 3; index++) {
      expect(signupThrottled("a", 3, BASE + index)).toBe(false);
    }
    expect(signupThrottled("a", 3, BASE + 59 * 60 * 1000)).toBe(true);
    expect(signupThrottled("a", 3, BASE + 60 * 60 * 1000)).toBe(false);
  });

  it("不同 key 互不影响", () => {
    resetSignupThrottle();
    expect(signupThrottled("x", 1, BASE)).toBe(false);
    expect(signupThrottled("x", 1, BASE + 1)).toBe(true);
    expect(signupThrottled("y", 1, BASE + 2)).toBe(false);
  });

  it("过期条目不再计入窗口", () => {
    resetSignupThrottle("z");
    signupThrottled("z", 2, BASE);
    signupThrottled("z", 2, BASE + 2 * 60 * 60 * 1000);
    expect(signupThrottled("z", 2, BASE + 2 * 60 * 60 * 1000 + 1)).toBe(false);
  });
});
