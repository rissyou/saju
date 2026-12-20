"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { saveInput } from "@/lib/clientStore";
import BirthFields, { draftToInput, emptyDraft } from "./BirthFields";

export default function BirthForm() {
  const router = useRouter();
  const [draft, setDraft] = useState(emptyDraft);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = draftToInput(draft);
    if (!parsed.ok) return setError(parsed.error);
    setError(null);
    // 생년월일이 URL·서버 로그에 남지 않도록 주소창 대신 세션 저장소로 넘긴다
    saveInput(parsed.input);
    router.push("/result");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <BirthFields value={draft} onChange={setDraft} />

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
