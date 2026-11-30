import { readFileSync } from "node:fs";
import { Document, renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { renderMockReport } from "@/server/mock-report-pdf";
import { AnalysisPage, CoverPage, PaperPage } from "@/server/mock-report-summary";
import type { ResultView } from "@/server/mocks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const DIR = "/private/tmp/claude-501/-Users-samrudhdhaimodkar-convert-club/ca176b8f-9950-4ad7-8ec4-13da51133d74/scratchpad";

/** LOCAL PROTOTYPE ONLY (never committed): the new PDF, from a real finished attempt. ?page=analysis&tall=1 draws the analysis page on one very tall sheet to judge its length. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const r = JSON.parse(readFileSync(`${DIR}/result-${u.searchParams.get("f") === "strong" ? "strong" : "real"}.json`, "utf8")) as ResultView;
  r.submittedAt = r.submittedAt ? new Date(r.submittedAt) : null;
  const student = { name: "Asha Verma", email: "asha@example.com" };
  const page = u.searchParams.get("page");
  let buf: Buffer;
  if (page === "analysis") buf = await renderToBuffer(createElement(Document, null, createElement(AnalysisPage, { r, stamp: "Prepared for Asha Verma. Personal copy.", size: u.searchParams.get("h") ? [595, Number(u.searchParams.get("h"))] : u.searchParams.get("tall") ? [595, 1500] : "A4" })));
  else if (page === "paper") buf = await renderToBuffer(createElement(Document, null, createElement(PaperPage, { r, stamp: "Prepared for Asha Verma. Personal copy." })));
  else if (page === "cover") buf = await renderToBuffer(createElement(Document, null, createElement(CoverPage, { r, student, stamp: "Prepared for Asha Verma. Personal copy." })));
  else buf = await renderMockReport(r, student, u.searchParams.get("only") === "summary" ? "summary" : undefined);
  return new Response(new Uint8Array(buf), { headers: { "content-type": "application/pdf" } });
}
