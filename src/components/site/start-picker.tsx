"use client";

import { useState } from "react";
import clsx from "clsx";
import { Check } from "lucide-react";
import { SignupCard } from "@/components/site/signup-card";

export type StartExam = "SNAP" | "CAT" | "XAT";
const EXAMS: { key: StartExam; facts: string[] }[] = [
  { key: "SNAP", facts: ["60 questions", "60 minutes"] },
  { key: "CAT", facts: ["68 questions", "2 hours, 3 timed sections"] },
  { key: "XAT", facts: ["95 questions", "3 hours, with Decision Making"] },
];

/** Step 1 and 2 of the ad landing page: choose the exam, then make the free account, which lands on that exam's free mock. */
export function StartPicker({ initial, googleEnabled }: { initial: StartExam | null; googleEnabled: boolean }) {
  const [exam, setExam] = useState<StartExam | null>(initial);
  return (
    <div>
      <p className="type-eyebrow text-oxblood">Step 1</p>
      <h2 className="mt-1 font-display text-[22px] font-bold leading-[1.2] text-ink">Which exam are you preparing for?</h2>
      <div role="radiogroup" aria-label="Choose your exam" className="mt-4 grid gap-3 sm:grid-cols-3">
        {EXAMS.map((e) => {
          const on = exam === e.key;
          return (
            <button key={e.key} type="button" role="radio" aria-checked={on} onClick={() => setExam(e.key)} data-track={`start_pick_${e.key.toLowerCase()}`}
              className={clsx("relative rounded-2xl border-2 p-4 text-left transition", on ? "border-oxblood bg-oxblood-tint shadow-card" : "border-line bg-card hover:border-oxblood-line")}>
              <span className="flex items-center justify-between">
                <span className="font-display text-[26px] font-bold leading-none text-ink">{e.key}</span>
                <span className={clsx("flex size-6 items-center justify-center rounded-full border-2", on ? "border-oxblood bg-oxblood text-white" : "border-line-strong")}>{on && <Check className="size-3.5" aria-hidden />}</span>
              </span>
              <span className="mt-2 block text-[12.5px] leading-[1.5] text-ink-muted">{e.facts.join(" · ")}</span>
              <span className="mt-1 block text-[12px] font-semibold text-gold-deep">1 free full mock</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8" id="signup">
        <p className="type-eyebrow text-oxblood">Step 2</p>
        <h2 className="mt-1 font-display text-[22px] font-bold leading-[1.2] text-ink">{exam ? `Create your free account to start your ${exam} mock` : "Create your free account to start your mock"}</h2>
        <p className="mt-1.5 text-[13px] text-ink-muted">No card. No payment. It takes under a minute.</p>
        <div className="mt-4"><SignupCard next={exam ? `/student/mocks?exam=${exam.toLowerCase()}` : "/student/mocks"} googleEnabled={googleEnabled} heading="Your details" intro="" /></div>
      </div>
    </div>
  );
}
