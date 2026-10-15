import { Eye } from "lucide-react";
import { exitStudentModeAction, giveTestCallAction, giveTestCreditsAction, resetStudentModeAction, setStudentModeStageAction } from "@/app/student-mode-actions";
import { STAGE_LABEL, STUDENT_MODE_STAGES, type ModeStage } from "@/lib/student-mode";

const btn = "min-h-8 rounded-lg border border-line-strong bg-card px-2.5 text-[11.5px] font-semibold text-ink hover:border-ink";

/** Shown at the top of the student portal while the admin is using it as the test student. */
export function StudentModeBar({ stage }: { stage: ModeStage }) {
  return (
    <div className="border-b border-gold-line bg-gold-tint px-4 py-2.5 sm:px-6" role="status">
      <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-4 gap-y-2">
        <p className="flex items-center gap-2 text-[12.5px] font-semibold text-ink"><Eye className="size-4 text-gold" aria-hidden />Student mode · you are the test student</p>
        <p className="text-[11.5px] text-ink-muted">Nothing here touches real students, mentors or money. Payments are off and no email leaves.</p>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <form action={setStudentModeStageAction} className="flex items-center gap-1.5">
            <label htmlFor="sm-stage" className="text-[11.5px] text-ink-muted">Look like</label>
            <select id="sm-stage" name="stage" defaultValue={stage} className="min-h-8 rounded-lg border border-line-strong bg-card px-2 text-[11.5px] font-semibold text-ink">
              {STUDENT_MODE_STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s].label}</option>)}
            </select>
            <button className={btn}>Switch</button>
          </form>
          <form action={giveTestCreditsAction}><input type="hidden" name="pack" value="mocks" /><button className={btn} title="Adds 3 SNAP mock credits and 1 test mock">+ Mock credits</button></form>
          <form action={giveTestCreditsAction}><input type="hidden" name="pack" value="interview" /><button className={btn} title="Adds 2 PI, 1 GD, 1 WAT and 1 SOP credit">+ Interview credits</button></form>
          <form action={giveTestCallAction}><input type="hidden" name="slug" value="guidance-call" /><button className={btn} title="Gives the test student a paid 30-minute guidance call to schedule">+ Guidance call</button></form>
          <form action={giveTestCallAction}><input type="hidden" name="slug" value="strategy-call" /><button className={btn} title="Gives the test student a paid 45-minute strategy call to schedule">+ Strategy call</button></form>
          <form action={resetStudentModeAction}><button className={btn} title="Clears the test student's attempts, credits, calls and tracked interviews">Reset</button></form>
          <form action={exitStudentModeAction}><button className="min-h-8 rounded-lg bg-ink px-3 text-[11.5px] font-semibold text-white">Exit student mode</button></form>
        </div>
      </div>
    </div>
  );
}
