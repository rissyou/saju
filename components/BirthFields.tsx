"use client";

import type { ReactNode } from "react";
import { BIRTH_PLACES, MAX_YEAR, MIN_YEAR, type BirthPlaceId } from "@/lib/saju/constants";
import type { CalendarType, Gender, ZiHourRule } from "@/lib/saju/types";
import { parseBirthInput, type ParseResult } from "@/lib/saju/validate";

const YEARS = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MAX_YEAR - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

const fieldClass =
  "h-12 w-full rounded-xl border border-line bg-card px-3 text-base text-ink outline-none transition focus:border-seal focus:ring-2 focus:ring-seal/20 disabled:bg-ink/10 disabled:text-ink-soft";

function Segmented<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-night/60 border border-line p-1">
      {options.map((o) => (
        <label
          key={o.value}
          className={`flex h-11 cursor-pointer items-center justify-center rounded-lg text-base font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-seal ${
            value === o.value ? "bg-seal font-bold text-night shadow-sm" : "text-ink-soft"
          }`}
        >
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="sr-only"
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
          {label}
        </label>
      ) : (
        <p className="text-sm font-semibold text-ink">{label}</p>
      )}
      {children}
    </div>
  );
}

function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-[15px] text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 accent-seal"
      />
      {children}
    </label>
  );
}

/** 입력 중인 값 (select는 문자열로 다룬다) */
export interface BirthDraft {
  name: string;
  gender: Gender;
  calendar: CalendarType;
  isLeapMonth: boolean;
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
  timeUnknown: boolean;
  birthPlace: BirthPlaceId;
  ziHourRule: ZiHourRule;
}

export function emptyDraft(gender: Gender = "F"): BirthDraft {
  return {
    name: "",
    gender,
    calendar: "solar",
    isLeapMonth: false,
    year: "",
    month: "",
    day: "",
    hour: "",
    minute: "0",
    timeUnknown: false,
    birthPlace: "seoul",
    ziHourRule: "jo",
  };
}

/** 입력 값을 검증된 BirthInput으로 바꾼다 (클라이언트·서버 공용 검증 사용) */
export function draftToInput(d: BirthDraft): ParseResult {
  if (!d.year || !d.month || !d.day) return { ok: false, error: "생년월일을 모두 선택해 주세요." };
  if (!d.timeUnknown && d.hour === "") return { ok: false, error: "태어난 시간을 선택하거나 '시간 모름'을 체크해 주세요." };
  return parseBirthInput({
    name: d.name.trim() || undefined,
    gender: d.gender,
    calendar: d.calendar,
    isLeapMonth: d.calendar === "lunar" && d.isLeapMonth,
    year: Number(d.year),
    month: Number(d.month),
    day: Number(d.day),
    hour: d.timeUnknown ? null : Number(d.hour),
    minute: d.timeUnknown ? null : Number(d.minute),
    birthPlace: d.birthPlace,
    ziHourRule: d.ziHourRule,
  });
}

/**
 * 한 사람의 출생 정보 입력 칸. 한 화면에 두 번 쓸 수 있도록 id·name에 prefix를 붙인다.
 */
export default function BirthFields({
  value: d,
  onChange,
  prefix = "",
  namePlaceholder = "리포트에서 부를 이름",
}: {
  value: BirthDraft;
  onChange: (next: BirthDraft) => void;
  prefix?: string;
  namePlaceholder?: string;
}) {
  const set = <K extends keyof BirthDraft>(key: K, v: BirthDraft[K]) => onChange({ ...d, [key]: v });
  const days = Array.from({ length: d.calendar === "lunar" ? 30 : 31 }, (_, i) => i + 1);
  const id = (s: string) => `${prefix}${s}`;

  return (
    <div className="space-y-6">
      <Field label="이름 (선택)" htmlFor={id("name")}>
        <input
          id={id("name")}
          type="text"
          value={d.name}
          maxLength={10}
          onChange={(e) => set("name", e.target.value)}
          placeholder={namePlaceholder}
          autoComplete="off"
          className={fieldClass}
        />
      </Field>

      <Field label="성별">
        <Segmented
          name={id("gender")}
          value={d.gender}
          onChange={(v) => set("gender", v)}
          options={[
            { value: "F", label: "여성" },
            { value: "M", label: "남성" },
          ]}
        />
      </Field>

      <Field label="생년월일">
        <Segmented
          name={id("calendar")}
          value={d.calendar}
          onChange={(v) =>
            onChange(
              v === "solar"
                ? { ...d, calendar: v, isLeapMonth: false, day: d.day === "31" ? "" : d.day }
                : { ...d, calendar: v },
            )
          }
          options={[
            { value: "solar", label: "양력" },
            { value: "lunar", label: "음력" },
          ]}
        />
        <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2">
          <select aria-label="태어난 해" value={d.year} onChange={(e) => set("year", e.target.value)} className={fieldClass}>
            <option value="">년</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}년
              </option>
            ))}
          </select>
          <select aria-label="태어난 월" value={d.month} onChange={(e) => set("month", e.target.value)} className={fieldClass}>
            <option value="">월</option>
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                {m}월
              </option>
            ))}
          </select>
          <select aria-label="태어난 일" value={d.day} onChange={(e) => set("day", e.target.value)} className={fieldClass}>
            <option value="">일</option>
            {days.map((x) => (
              <option key={x} value={x}>
                {x}일
              </option>
            ))}
          </select>
        </div>
        {d.calendar === "lunar" && (
          <Checkbox checked={d.isLeapMonth} onChange={(v) => set("isLeapMonth", v)}>
            윤달
          </Checkbox>
        )}
      </Field>

      <Field label="태어난 시간">
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="태어난 시"
            value={d.hour}
            disabled={d.timeUnknown}
            onChange={(e) => set("hour", e.target.value)}
            className={fieldClass}
          >
            <option value="">시</option>
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h}시
              </option>
            ))}
          </select>
          <select
            aria-label="태어난 분"
            value={d.minute}
            disabled={d.timeUnknown}
            onChange={(e) => set("minute", e.target.value)}
            className={fieldClass}
          >
            {MINUTES.map((m) => (
              <option key={m} value={m}>
                {m}분
              </option>
            ))}
          </select>
        </div>
        <Checkbox checked={d.timeUnknown} onChange={(v) => set("timeUnknown", v)}>
          시간 모름
        </Checkbox>
      </Field>

      <Field label="태어난 곳" htmlFor={id("birthPlace")}>
        <select
          id={id("birthPlace")}
          value={d.birthPlace}
          onChange={(e) => set("birthPlace", e.target.value as BirthPlaceId)}
          className={fieldClass}
        >
          {BIRTH_PLACES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <p className="text-xs text-ink-soft">출생지 경도로 실제 태양시를 보정해요.</p>
      </Field>

      <details className="group rounded-xl border border-line bg-card/60 px-4">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink-soft">
          고급 옵션
          <span className="transition group-open:rotate-180">⌄</span>
        </summary>
        <div className="space-y-2 pb-4">
          <p className="text-sm font-semibold text-ink">23시~24시 출생 기준</p>
          <Segmented
            name={id("ziHourRule")}
            value={d.ziHourRule}
            onChange={(v) => set("ziHourRule", v)}
            options={[
              { value: "jo", label: "다음 날로 (기본)" },
              { value: "ya", label: "당일로 (야자시)" },
            ]}
          />
        </div>
      </details>
    </div>
  );
}
