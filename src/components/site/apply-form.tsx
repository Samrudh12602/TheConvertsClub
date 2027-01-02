"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { GoodForPicker } from "@/components/site/tag-picker";
import { BIO_MAX, HIGHLIGHT_MAX, SCORES_MAX } from "@/lib/mentor-card";
import { mentorApplicationSchema, type MentorApplicationInput } from "@/lib/validation/forms";

export function ApplyForm() {
  const [busy, setBusy] = useState(false);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoErr, setPhotoErr] = useState<string | null>(null);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [goodFor, setGoodFor] = useState<string[]>([]);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    control,
  } = useForm<MentorApplicationInput>({ resolver: zodResolver(mentorApplicationSchema), mode: "onTouched", defaultValues: { bio: "", highlight1: "", highlight2: "", highlight3: "", examScores: "" } });
  const bio = useWatch({ control, name: "bio" });

  // The hours picker above sends its total here.
  useEffect(() => {
    const on = (e: Event) => setValue("hoursPerWeek", String((e as CustomEvent<number>).detail) as never, { shouldValidate: true, shouldDirty: true });
    window.addEventListener("mentor-hours", on);
    return () => window.removeEventListener("mentor-hours", on);
  }, [setValue]);

  async function submit(data: MentorApplicationInput, e?: React.BaseSyntheticEvent) {
    const fileInput = (e?.target as HTMLFormElement | undefined)?.elements.namedItem("photo") as HTMLInputElement | null;
    const file = fileInput?.files?.[0];
    if (!file) {
      setPhotoErr("Attach a professional photo.");
      return;
    }
    setPhotoErr(null);
    setBusy(true);
    setResult(null);
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => fd.set(k, String(v)));
    goodFor.forEach((t) => fd.append("goodFor", t));
    fd.set("photo", file);
    const res = await fetch("/api/applications/submit", { method: "POST", body: fd });
    const j = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!res.ok) {
      setResult({ ok: false, text: j.error ?? "Something went wrong. Please try again." });
      return;
    }
    setResult({ ok: true, text: "Application received. We'll email you if we'd like to move forward." });
    reset();
    setGoodFor([]);
    setPhotoName(null);
    fileInput.value = "";
  }

  if (result?.ok) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-teal-line bg-teal-tint px-6 py-14 text-center shadow-card">
        <span className="flex size-16 animate-pop items-center justify-center rounded-full bg-teal text-white shadow-glow"><Check className="size-8" aria-hidden /></span>
        <h2 className="mt-5 font-display text-[26px] font-bold text-ink">Application received</h2>
        <p className="mt-2 max-w-[40ch] text-[14.5px] leading-[1.7] text-ink-muted">{result.text}</p>
        <button type="button" onClick={() => setResult(null)} className="mt-5 text-[13px] font-semibold text-oxblood underline underline-offset-4">Send another application</button>
      </div>
    );
  }
  const group = "type-label mb-3 text-oxblood";
  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-oxblood via-gold to-oxblood p-px shadow-lift">
      <div className="rounded-[calc(1.5rem-1px)] bg-card p-6 sm:p-9">
        <h2 className="font-display text-[26px] font-bold leading-tight text-ink sm:text-[30px]">Apply to mentor</h2>
        <p className="mt-1.5 text-[14px] text-ink-muted">About three minutes. We read every application.</p>
        <form noValidate onSubmit={handleSubmit(submit)} aria-label="Mentor application" className="mt-7 flex flex-col gap-8">
          <fieldset>
            <legend className={group}>1 · About you</legend>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
              <Field label="Name" autoComplete="name" placeholder="Your full name" error={errors.name?.message} {...register("name")} />
              <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
              <Field label="Phone" type="tel" autoComplete="tel" placeholder="+91" error={errors.phone?.message} {...register("phone")} />
              <Field label="LinkedIn profile" type="url" placeholder="https://linkedin.com/in/…" error={errors.linkedinUrl?.message} {...register("linkedinUrl")} />
            </div>
          </fieldset>
          <fieldset>
            <legend className={group}>2 · Your admissions</legend>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
              <Field label="Institute and batch" placeholder="e.g. IIM Lucknow, 2026" error={errors.institute?.message} {...register("institute")} />
              <Field label="B-schools you converted" placeholder="e.g. IIM Lucknow, XLRI, SIBM Pune" error={errors.callsConverted?.message} {...register("callsConverted")} />
            </div>
          </fieldset>
          <fieldset>
            <legend className={group}>3 · Your card on our Mentors page</legend>
            <p className="-mt-1 mb-3 text-[12.5px] leading-[1.55] text-ink-muted">If you are accepted, students see this next to your photo, along with the B-schools you converted. You can change them later from your portal.</p>
            <label htmlFor="apply-bio" className="type-label mb-1.5 block text-ink-faint">Short bio</label>
            <textarea id="apply-bio" rows={3} maxLength={BIO_MAX} placeholder="e.g. Engineer and MBA student. I take stress rounds and help freshers tell their story well." aria-invalid={errors.bio ? true : undefined} className={`w-full rounded-lg border bg-white p-3 text-base leading-normal text-ink placeholder:text-ink-faint md:text-[13px] ${errors.bio ? "border-oxblood" : "border-line-strong"}`} {...register("bio")} />
            <div className="mt-1.5 flex justify-between gap-3 text-xs">
              <p role={errors.bio ? "alert" : undefined} className={errors.bio ? "text-oxblood" : "text-ink-faint"}>{errors.bio?.message ?? "Two or three lines, in your own words."}</p>
              <span className="tnum flex-none text-ink-faint">{(bio ?? "").length}/{BIO_MAX}</span>
            </div>
            <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
              <Field label="Highlight 1 (optional)" maxLength={HIGHLIGHT_MAX} placeholder="e.g. BE, Goa Engineering College" error={errors.highlight1?.message} {...register("highlight1")} />
              <Field label="Highlight 2 (optional)" maxLength={HIGHLIGHT_MAX} placeholder="e.g. Two years at Infosys" error={errors.highlight2?.message} {...register("highlight2")} />
              <Field label="Highlight 3 (optional)" maxLength={HIGHLIGHT_MAX} placeholder="e.g. National case competition winner" error={errors.highlight3?.message} {...register("highlight3")} />
            </div>
            <div className="mt-3"><Field label="Your entrance-exam scores (optional)" maxLength={SCORES_MAX} placeholder="e.g. CAT 99.2, SNAP 99.5" error={errors.examScores?.message} {...register("examScores")} /></div>
            <div className="mt-4"><GoodForPicker value={goodFor} onChange={setGoodFor} /></div>
          </fieldset>
          <fieldset>
            <legend className={group}>4 · Your time and photo</legend>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
              <Field label="Hours a week you can take" inputMode="numeric" placeholder="Be honest — 4 is fine" error={errors.hoursPerWeek?.message} {...register("hoursPerWeek")} />
              <div>
                <span className="type-label mb-1.5 block text-ink-faint">Professional photo</span>
                <label htmlFor="apply-photo" className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed px-4 py-2.5 text-[13px] transition-colors ${photoName ? "border-teal bg-teal-tint text-ink" : "border-line-strong bg-surface text-ink-muted hover:border-oxblood hover:bg-oxblood-tint"}`}>
                  {photoName ? <Check className="size-5 flex-none text-teal" aria-hidden /> : <ImagePlus className="size-5 flex-none text-oxblood" aria-hidden />}
                  <span className="min-w-0 truncate">{photoName ?? "Choose a photo (JPG, PNG or WebP)"}</span>
                </label>
                <input
                  id="apply-photo"
                  name="photo"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={(e) => {
                    setPhotoName(e.target.files?.[0]?.name ?? null);
                    if (e.target.files?.[0]) setPhotoErr(null);
                  }}
                  className="sr-only"
                />
                {photoErr && <p role="alert" className="mt-1.5 text-xs text-oxblood">{photoErr}</p>}
              </div>
            </div>
          </fieldset>
          <div>
            <label className="flex items-start gap-2.5 text-[12.5px] leading-[1.55] text-ink-2">
              <input type="checkbox" className="mt-0.5 size-4 flex-none" {...register("acceptTerms")} />
              <span>
                I confirm the details above are true, and I have read the <Link href="/mentor-agreement" target="_blank">Mentor Agreement</Link> and <Link href="/privacy" target="_blank">Privacy Policy</Link>. If I am accepted I will be asked to agree to them formally before I start.
              </span>
            </label>
            {errors.acceptTerms && <p role="alert" className="mt-1.5 text-xs text-oxblood">{errors.acceptTerms.message}</p>}
          </div>
          <Button type="submit" size="lg" disabled={busy} className="min-h-[56px] w-full rounded-xl text-[15px]">
            {busy ? "Sending…" : <>Send application <ArrowRight className="size-4" aria-hidden /></>}
          </Button>
        </form>
        {result && !result.ok && (
          <Notice tone="oxblood" role="alert" className="mt-4">
            {result.text}
          </Notice>
        )}
      </div>
    </div>
  );
}
