"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { savePair } from "@/lib/clientStore";
import BirthFields, { draftToInput, emptyDraft } from "./BirthFields";

export default function GunghapForm() {
  const router = useRouter();
  const [a, setA] = useState(() => emptyDraft("F"));
  const [b, setB] = useState(() => emptyDraft("M"));
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const pa = draftToInput(a);
    if (!pa.ok) return setError(`나: ${pa.error}`);
    const pb = draftToInput(b);
    if (!pb.ok) return setError(`상대방: ${pb.error}`);
    setError(null);
    // 생년월일이 URL·서버 로그에 남지 않도록 세션 저장소로 넘긴다
    savePair([pa.input, pb.input]);
    router.push("/gunghap/result");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      <fieldset className="space-y-4 rounded-2xl border border-line bg-white/60 p-4">
        <legend className="px-1 font-serif text-lg font-bold">나</legend>
        <BirthFields value={a} onChange={setA} prefix="a-" namePlaceholder="내 이름" />
      </fieldset>
      <fieldset className="space-y-4 rounded-2xl border border-line bg-white/60 p-4">
        <legend className="px-1 font-serif text-lg font-bold">상대방</legend>
        <BirthFields value={b} onChange={setB} prefix="b-" namePlaceholder="상대방 이름" />
      </fieldset>

      {error && (
        <p role="alert" className="rounded-xl bg-seal/10 px-4 py-3 text-[15px] text-seal">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="h-14 w-full rounded-2xl bg-seal text-lg font-bold text-white shadow-md transition hover:bg-seal-dark active:scale-[0.99]"
      >
        궁합 보기
      </button>
      <p className="text-center text-xs leading-relaxed text-ink-soft">
        상대방의 정보는 상대방의 동의를 받아 입력해 주세요. 입력한 정보는 서버에 저장되지 않습니다.
      </p>
    </form>
  );
}
