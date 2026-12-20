import "server-only";
import { Redis } from "@upstash/redis";

/** 저장소 인터페이스 (테스트에서는 메모리 구현으로 바꿔 끼운다) */
export interface KvStore {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<unknown>;
  del(key: string): Promise<unknown>;
}

export class DbConfigError extends Error {}

let redis: Redis | null = null;

/** Upstash Redis. UPSTASH_REDIS_REST_URL/TOKEN 또는 Vercel 연동 시 KV_REST_API_URL/TOKEN을 읽는다. */
export function getKv(): KvStore {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new DbConfigError("Upstash Redis 환경변수가 설정되지 않았습니다.");
  redis ??= new Redis({ url, token });
  return redis;
}
