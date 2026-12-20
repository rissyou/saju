/**
 * 출생 시각 보정.
 *
 * - 입력 시각은 "출생 당시 한국의 벽시계 시각"으로 본다.
 *   서머타임(1948~51, 1955~60, 1987~88)과 표준시 변경(1954~61년 UTC+8:30)은
 *   IANA 시간대 데이터(Asia/Seoul)로 UTC 순간을 구해 자동 반영한다.
 * - 일주·시주는 출생지의 지방평균시(경도 × 4분)로 판단한다. (서울 ≈ UTC+8:28)
 * - 년주·월주(절기)는 실제 순간으로 판단한다. lunar-javascript는 절기를 UTC+8 기준으로
 *   계산하므로, 같은 순간을 UTC+8 벽시계로 바꿔서 넘긴다.
 */

const SEOUL_TZ = "Asia/Seoul";
const MINUTE = 60_000;

export interface WallTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: SEOUL_TZ,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** 주어진 UTC 순간에서 Asia/Seoul의 UTC 오프셋(ms) */
function seoulOffsetAt(utcMs: number): number {
  const parts = formatter.formatToParts(new Date(utcMs));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  // 초 단위 이하 잘림을 보정
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/** 한국 벽시계 시각 → UTC 순간(ms) */
export function seoulWallTimeToUtc(t: Omit<WallTime, "second">): number {
  const wallAsUtc = Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute);
  let utc = wallAsUtc - seoulOffsetAt(wallAsUtc);
  // 오프셋이 바뀌는 경계(서머타임 시작·종료) 근처에서 한 번 더 맞춘다
  const offset2 = seoulOffsetAt(utc);
  if (wallAsUtc - offset2 !== utc) utc = wallAsUtc - offset2;
  return utc;
}

/** UTC 순간에 고정 오프셋(분)을 더한 벽시계 시각 */
export function utcToWallTime(utcMs: number, offsetMinutes: number): WallTime {
  const d = new Date(utcMs + offsetMinutes * MINUTE);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
  };
}

export interface CorrectedTimes {
  utcMs: number;
  /** 절기 판단용: 같은 순간의 UTC+8 벽시계 시각 */
  jieqiClock: WallTime;
  /** 일주·시주 판단용: 출생지 지방평균시 */
  localMeanTime: WallTime;
  /** 출생 당시 한국 표준시 오프셋(분) */
  seoulOffsetMinutes: number;
}

export function correctBirthTime(
  wall: Omit<WallTime, "second">,
  longitude: number,
): CorrectedTimes {
  const utcMs = seoulWallTimeToUtc(wall);
  return {
    utcMs,
    jieqiClock: utcToWallTime(utcMs, 8 * 60),
    localMeanTime: utcToWallTime(utcMs, longitude * 4),
    seoulOffsetMinutes: Math.round(seoulOffsetAt(utcMs) / MINUTE),
  };
}

/**
 * 서머타임 시행 중인 오프셋인지.
 * 1948~51·1987~88년은 UTC+10:00, 1955~60년은 (표준시 UTC+8:30에 1시간을 더한) UTC+9:30.
 */
export function isSummerTimeOffset(offsetMinutes: number): boolean {
  return offsetMinutes === 10 * 60 || offsetMinutes === 9 * 60 + 30;
}

export function formatOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `${sign}${hh}:${mm}`;
}
