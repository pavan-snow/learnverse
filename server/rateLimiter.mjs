export function createRateLimiter({
  perMinuteLimit = 8,
  dailyLimit = 40,
} = {}) {
  const minuteBuckets = new Map();
  const dailyBuckets = new Map();

  function getDayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  return {
    checkAndConsume(clientKey = 'anonymous') {
      const now = Date.now();
      const windowStart = now - 60_000;

      const timestamps = (minuteBuckets.get(clientKey) || []).filter(
        (ts) => ts > windowStart,
      );

      if (timestamps.length >= perMinuteLimit) {
        const oldest = timestamps[0] || now;
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((oldest + 60_000 - now) / 1000),
        );
        return {
          allowed: false,
          status: 429,
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfterSeconds,
          message: `Rate limit reached (${perMinuteLimit} requests/minute). Please wait ${retryAfterSeconds}s before trying again.`,
        };
      }

      const dayKey = `${clientKey}:${getDayKey()}`;
      const dailyUsed = dailyBuckets.get(dayKey) || 0;
      if (dailyUsed >= dailyLimit) {
        return {
          allowed: false,
          status: 429,
          code: 'DAILY_QUOTA_EXCEEDED',
          retryAfterSeconds: 3600,
          message: `Daily AI usage cap (${dailyLimit} requests/day) reached to protect your API quota.`,
        };
      }

      timestamps.push(now);
      minuteBuckets.set(clientKey, timestamps);
      dailyBuckets.set(dayKey, dailyUsed + 1);

      return {
        allowed: true,
        remainingMinute: perMinuteLimit - timestamps.length,
        remainingDaily: dailyLimit - (dailyUsed + 1),
      };
    },

    getQuotaSnapshot(clientKey = 'anonymous') {
      const now = Date.now();
      const windowStart = now - 60_000;
      const minuteUsed = (minuteBuckets.get(clientKey) || []).filter(
        (ts) => ts > windowStart,
      ).length;
      const dailyUsed = dailyBuckets.get(`${clientKey}:${getDayKey()}`) || 0;

      return {
        perMinuteLimit,
        minuteRemaining: Math.max(0, perMinuteLimit - minuteUsed),
        dailyLimit,
        dailyRemaining: Math.max(0, dailyLimit - dailyUsed),
      };
    },
  };
}
