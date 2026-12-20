"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { BIRTH_PLACES, MAX_YEAR, MIN_YEAR, type BirthPlaceId } from "@/lib/saju/constants";
import type { CalendarType, Gender, ZiHourRule } from "@/lib/saju/types";
import { parseBirthInput } from "@/lib/saju/validate";

import { INPUT_STORAGE_KEY } from "@/lib/storageKeys";

const YEARS = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MAX_YEAR - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

const fieldClass =
  "h-12 w-full rounded-xl border border-line bg-white px-3 text-base text-ink outline-none transition focus:border-seal focus:ring-2 focus:ring-seal/20 disabled:bg-stone-100 disabled:text-stone-400";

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
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-stone-200/60 p-1">
      {options.map((o) => (
        <label
          key={o.value}
          className={`flex h-11 cursor-pointer items-center justify-center rounded-lg text-base font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-seal ${
            value === o.value ? "bg-white text-ink shadow-sm" : "text-ink-soft"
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

export default function BirthForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("F");
  const [calendar, setCalendar] = useState<CalendarType>("solar");
  const [isLeapMonth, setIsLeapMonth] = useState(false);
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("0");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [birthPlace, setBirthPlace] = useState<BirthPlaceId>("seoul");
  const [ziHourRule, setZiHourRule] = useState<ZiHourRule>("jo");
  const [error, setError] = useState<string | null>(null);

  const days = Array.from({ length: calendar === "lunar" ? 30 : 31 }, (_, i) => i + 1);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!year || !month || !day) return setError("생년월일을 모두 선택해 주세요.");
    if (!timeUnknown && hour === "") return setError("태어난 시간을 선택하거나 '시간 모름'을 체크해 주세요.");

    const parsed = parseBirthInput({
      name: name.trim() || undefined,
      gender,
      calendar,
      isLeapMonth: calendar === "lunar" && isLeapMonth,
      year: Number(year),
      month: Number(month),
      day: Number(day),
      hour: timeUnknown ? null : Number(hour),
      minute: timeUnknown ? null : Number(minute),
      birthPlace,
      ziHourRule,
    });
    if (!parsed.ok) return setError(parsed.error);

    setError(null);
    // 생년월일이 URL·서버 로그에 남지 않도록 주소창 대신 세션 저장소로 넘긴다
    sessionStorage.setItem(INPUT_STORAGE_KEY, JSON.stringify(parsed.input));
    router.push("/result");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <Field label="이름 (선택)" htmlFor="name">
        <input
          id="name"
          type="text"
          value={name}
          maxLength={10}
          onChange={(e) => setName(e.target.value)}
          placeholder="리포트에서 부를 이름"
          autoComplete="off"
          className={fieldClass}
        />
      </Field>

      <Field label="성별">
        <Segmented
          name="gender"
          value={gender}
          onChange={setGender}
          options={[
            { value: "F", label: "여성" },
            { value: "M", label: "남성" },
          ]}
        />
      </Field>

      <Field label="생년월일">
        <Segmented
          name="calendar"
          value={calendar}
          onChange={(v) => {
            setCalendar(v);
            if (v === "solar") {
              setIsLeapMonth(false);
              if (day === "31") setDay("");
            }
          }}
          options={[
            { value: "solar", label: "양력" },
            { value: "lunar", label: "음력" },
          ]}
        />
        <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2">
          <select aria-label="태어난 해" value={year} onChange={(e) => setYear(e.target.value)} className={fieldClass}>
            <option value="">년</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}년
              </option>
            ))}
          </select>
          <select aria-label="태어난 월" value={month} onChange={(e) => setMonth(e.target.value)} className={fieldClass}>
            <option value="">월</option>
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                {m}월
              </option>
            ))}
          </select>
          <select aria-label="태어난 일" value={day} onChange={(e) => setDay(e.target.value)} className={fieldClass}>
            <option value="">일</option>
            {days.map((d) => (
              <option key={d} value={d}>
                {d}일
              </option>
            ))}
          </select>
        </div>
        {calendar === "lunar" && (
          <Checkbox checked={isLeapMonth} onChange={setIsLeapMonth}>
            윤달
          </Checkbox>
        )}
      </Field>

      <Field label="태어난 시간">
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="태어난 시"
            value={hour}
            disabled={timeUnknown}
            onChange={(e) => setHour(e.target.value)}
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
            value={minute}
            disabled={timeUnknown}
            onChange={(e) => setMinute(e.target.value)}
            className={fieldClass}
          >
            {MINUTES.map((m) => (
              <option key={m} value={m}>
                {m}분
              </option>
            ))}
          </select>
        </div>
        <Checkbox checked={timeUnknown} onChange={setTimeUnknown}>
          시간 모름
        </Checkbox>
      </Field>

      <Field label="태어난 곳" htmlFor="birthPlace">
        <select
          id="birthPlace"
          value={birthPlace}
          onChange={(e) => setBirthPlace(e.target.value as BirthPlaceId)}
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

      <details className="group rounded-xl border border-line bg-white/60 px-4">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink-soft">
          고급 옵션
          <span className="transition group-open:rotate-180">⌄</span>
        </summary>
        <div className="space-y-2 pb-4">
          <p className="text-sm font-semibold text-ink">23시~24시 출생 기준</p>
          <Segmented
            name="ziHourRule"
            value={ziHourRule}
            onChange={setZiHourRule}
            options={[
              { value: "jo", label: "다음 날로 (기본)" },
              { value: "ya", label: "당일로 (야자시)" },
            ]}
          />
        </div>
      </details>

      {error && (
        <p role="alert" className="rounded-xl bg-seal/10 px-4 py-3 text-[15px] text-seal">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="h-14 w-full rounded-2xl bg-seal text-lg font-bold text-white shadow-md transition hover:bg-seal-dark active:scale-[0.99]"
      >
        내 사주 보기
      </button>
    </form>
  );
}
