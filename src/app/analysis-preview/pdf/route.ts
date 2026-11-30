import { Document, renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { sampleResult } from "@/lib/mock-sample";
import { SolutionPages, renderMockReport } from "@/server/mock-report-pdf";
import { AnalysisPage, CoverPage, PaperPage, ScorecardPages, TimePage } from "@/server/mock-report-summary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGES = { cover: CoverPage, plan: AnalysisPage, time: TimePage, paper: PaperPage, score: ScorecardPages } as const;

/** PROTOTYPE (branch only): the redesigned PDF for the invented sample attempt. `?page=cover|plan|time|paper|score` draws one part on its own. */
export async function GET(req: Request) {
  const r = sampleResult();
  const student = { name: "Sample Student", email: "sample@example.com" };
  const stamp = "Prepared for Sample Student. Personal copy: please don't share.";
  const sp = new URL(req.url).searchParams;
  if (sp.get("page") === "solutions") {
    const n = Number(sp.get("n") ?? 4);
    const few = { ...r, questions: r.questions.slice(0, n), analysis: { ...r.analysis, results: r.analysis.results.slice(0, n) } };
    const out = await renderToBuffer(createElement(Document, null, createElement(SolutionPages as never, { r: few, imgs: new Map(), stamp } as never)));
    return new Response(new Uint8Array(out), { headers: { "content-type": "application/pdf" } });
  }
  const page = sp.get("page") as keyof typeof PAGES | null;
  const buf = page && PAGES[page]
    ? await renderToBuffer(createElement(Document, null, createElement(PAGES[page] as never, { r, student, stamp } as never)))
    : await renderMockReport(r, student, new URL(req.url).searchParams.get("only") === "solutions" ? "solutions" : undefined);
  return new Response(new Uint8Array(buf), { headers: { "content-type": "application/pdf", "content-disposition": 'inline; filename="sample-analysis.pdf"' } });
}
