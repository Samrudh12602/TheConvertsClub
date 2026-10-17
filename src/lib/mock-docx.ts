import { unzipSync, strFromU8 } from "fflate";
import { stripMarkup } from "@/lib/rich";
import { normaliseTita } from "@/lib/mock-analysis";

export { stripMarkup };

/**
 * Reads a SNAP mock paper (.docx: question paper + answer key + detailed solutions) into the shape the importer stores.
 * Pure: no database, no network. It is a port of scripts/mock-docx-to-json.py, and the two must agree.
 *
 * Expected layout:
 *   Section N: <name>                      starts a section
 *   Qn.  <text>                            starts a question (more lines may follow as the stem)
 *   (a)  <text> ... (d)  <text>            the four options
 *   Directions (Questions a-b): <text>     a shared passage/data set for a range of questions; a table may follow it
 *   Answer Key                             then a grid table of  Q | Ans  (or  Q | Ans | Level)  groups
 *   Detailed Solutions                     then  Qn.  [Level]  Answer: (x)  <text>  and the explanation paragraphs
 */

export interface ParsedQuestion { number: number; stem: string; options: string[]; correct: number; explanation: string | null; context: { lines: string[]; table: string[][] | null } | null; /** MCQ (pick one of four) or TITA (type in the answer, CAT). */ kind: "MCQ" | "TITA"; /** The right answer of a TITA question, as written in the key. */ correctText: string | null }
export interface ParsedSection { name: string; questions: ParsedQuestion[] }
/** A picture found in the paper. Question and solution text refer to it as [[img:<index>|<width px>]]; the importer swaps the index for a stored id. */
export interface ParsedImage { index: number; contentType: string; bytes: Uint8Array }
export interface ParsedMock { title: string | null; sections: ParsedSection[]; problems: string[]; warnings: string[]; total: number; images?: ParsedImage[] }

/** What a picture needs to be shown in the browser and in the PDF. */
const IMAGE_TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" };
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const MAX_IMAGES_TOTAL_BYTES = 15 * 1024 * 1024;

interface ImgCtx { rels: Map<string, string>; media: Record<string, Uint8Array>; images: ParsedImage[]; byPath: Map<string, number>; unsupported: string[]; tooBig: string[] }



const SECTION = /^Section\s+(\d+)\s*:\s*(.+)$/;
const QSTART = /^Q(\d+)\.\s+([\s\S]*)$/;
/** CAT papers tag every question [MCQ] or [TITA] right after its number. */
const KIND_TAG = /^\[(MCQ|TITA)\]\s*/;
/** The blank line under a TITA question ("Answer: ________"). Never part of the question text. */
const TITA_BLANK = /^Answer:\s*[_\u2581\u2014.\s]{3,}$/i;
const OPTION = /^\(([a-e])\)\s+([\s\S]*)$/;
const SETDIR = /^Directions\s*\(Questions?\s*(\d+)\s*[–—-]\s*(\d+)\)\s*:\s*([\s\S]*)$/;
/** XAT papers write the same thing as "Directions for Q27–Q29: …". */
const SETDIR_FOR = /^Directions\s+for\s+Q(?:uestions?)?\.?\s*(\d+)\s*[–—-]\s*Q?(\d+)\s*:\s*([\s\S]*)$/;
const SOLUTION = /^Q(\d+)\.\s+(?:\[[^\]]*\]\s*)?Answer:\s*\(([a-e])\)\s*([\s\S]*)$/;
/** A TITA solution names the typed answer itself: "Q5.  [Easy]  Answer: 2134". */
const SOLUTION_TITA = /^Q(\d+)\.\s+(?:\[[^\]]*\]\s*)?Answer:\s*([^\s(][^\n]*?)\s*$/;
const LETTER = "abcde";

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (s: string) => s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, g: string) => {
  if (g[0] === "#") { const n = g[1] === "x" || g[1] === "X" ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return ENTITIES[g] ?? m;
});

const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", "−": "⁻", "=": "⁼", "(": "⁽", ")": "⁾", n: "ⁿ", i: "ⁱ" };
const SUB: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", "+": "₊", "-": "₋", "−": "₋", "=": "₌", "(": "₍", ")": "₎" };
const raise = (t: string, map: Record<string, string>, fallback: string) => (t && [...t].every((c) => map[c]) ? [...t].map((c) => map[c]).join("") : t ? `${fallback}(${t})` : "");

/** The text of one run: its words, with tabs and line breaks, and its underline / superscript / subscript kept. */
/** A picture in a run: stored once per media file, and written into the text as a [[img:…]] marker. */
function pictureMarker(xml: string, ctx: ImgCtx): string {
  const drawing = xml.startsWith("<w:drawing");
  const rid = drawing ? /<a:blip\b[^>]*?r:embed="([^"]+)"/.exec(xml)?.[1] : /<v:imagedata\b[^>]*?r:id="([^"]+)"/.exec(xml)?.[1];
  const target = rid ? ctx.rels.get(rid) : undefined;
  const label = target ? target.split("/").pop()! : "a picture";
  if (!target) { ctx.unsupported.push(label); return ""; }
  const ext = label.split(".").pop()!.toLowerCase();
  const type = IMAGE_TYPES[ext];
  if (!type) { ctx.unsupported.push(label); return ""; }
  const path = target.startsWith("/") ? target.slice(1) : `word/${target.replace(/^\.\//, "")}`;
  const bytes = ctx.media[path];
  if (!bytes) { ctx.unsupported.push(label); return ""; }
  if (bytes.length > MAX_IMAGE_BYTES) { ctx.tooBig.push(label); return ""; }
  let idx = ctx.byPath.get(path);
  if (idx === undefined) { idx = ctx.images.length; ctx.images.push({ index: idx, contentType: type, bytes }); ctx.byPath.set(path, idx); }
  let width: number | null = null;
  if (drawing) { const cx = /<wp:extent\s+cx="(\d+)"/.exec(xml)?.[1]; if (cx) width = Math.round(Number(cx) / 9525); }
  else { const pt = /width:\s*([\d.]+)pt/.exec(xml)?.[1]; if (pt) width = Math.round((Number(pt) * 96) / 72); }
  return `[[img:${idx}${width ? `|${width}` : ""}]]`;
}

function runText(xml: string, ctx: ImgCtx): string {
  let out = "";
  const re = /<w:drawing\b[\s\S]*?<\/w:drawing>|<w:pict\b[\s\S]*?<\/w:pict>|<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\s*\/>|<w:br\b([^>]*)\/?>|<w:cr\s*\/>|<w:noBreakHyphen\s*\/>|<m:t(?:\s[^>]*)?>([^<]*)<\/m:t>/g;
  for (let m = re.exec(xml); m; m = re.exec(xml)) {
    if (m[0].startsWith("<w:drawing") || m[0].startsWith("<w:pict")) out += pictureMarker(m[0], ctx);
    else if (m[1] !== undefined) out += decode(m[1]);
    else if (m[3] !== undefined) out += decode(m[3]);
    else if (m[0].startsWith("<w:tab")) out += "\t";
    else if (m[0].startsWith("<w:br")) { if (!/w:type="(page|column)"/.test(m[2] ?? "")) out += "\n"; }
    else if (m[0].startsWith("<w:cr")) out += "\n";
    else out += "-";
  }
  const props = /<w:rPr>([\s\S]*?)<\/w:rPr>/.exec(xml)?.[1] ?? "";
  const va = /<w:vertAlign\s+w:val="(superscript|subscript)"/.exec(props)?.[1];
  if (va === "superscript") out = raise(out, SUP, "^");
  else if (va === "subscript") out = raise(out, SUB, "_");
  const u = /<w:u\b([^>]*)\/?>/.exec(props);
  const underlined = Boolean(u) && !/w:val="none"/.test(u![1]);
  if (underlined && out.trim()) { const lead = /^\s*/.exec(out)![0], trail = /\s*$/.exec(out)![0]; out = `${lead}<u>${out.trim()}</u>${trail}`; }
  return out;
}

/** The text of one <w:p>…</w:p>, the way Word shows it (tabs and line breaks kept, underlines marked). */
function paragraphText(rawXml: string, ctx: ImgCtx): string {
  const xml = rawXml.replace(/<mc:Fallback\b[\s\S]*?<\/mc:Fallback>/g, ""); // Word writes a picture twice (modern + fallback): keep one
  let out = "";
  const re = /<w:r\b[^>]*?(?:\/>|>([\s\S]*?)<\/w:r>)|<m:oMath\b[^>]*>[\s\S]*?<\/m:oMath>/g;
  for (let m = re.exec(xml); m; m = re.exec(xml)) out += m[0].startsWith("<m:oMath") ? runText(m[0], ctx) : runText(m[1] ?? "", ctx);
  return out.replace(/<\/u><u>/g, "");
}

/** Pictures that couldn't be used (wrong format, too big) and equations can't be shown as text; the importer warns so they aren't lost silently. */
const hasEquation = (xml: string) => /<m:oMath\b/.test(xml);

type Block = { kind: "p"; text: string; pic: boolean; math: boolean } | { kind: "tbl"; rows: string[][]; pic: boolean; math: boolean };

function paragraphsIn(xml: string, ctx: ImgCtx): string[] {
  const out: string[] = [];
  const re = /<w:p\b[^>]*?(?:\/>|>([\s\S]*?)<\/w:p>)/g;
  for (let m = re.exec(xml); m; m = re.exec(xml)) out.push(paragraphText(m[1] ?? "", ctx));
  return out;
}

function tableRows(xml: string, ctx: ImgCtx): string[][] {
  const rows: string[][] = [];
  const rowRe = /<w:tr\b[^>]*>([\s\S]*?)<\/w:tr>/g;
  for (let r = rowRe.exec(xml); r; r = rowRe.exec(xml)) {
    const cells: string[] = [];
    const cellRe = /<w:tc\b[^>]*>([\s\S]*?)<\/w:tc>/g;
    for (let c = cellRe.exec(r[1]); c; c = cellRe.exec(r[1])) {
      const span = /<w:gridSpan\s+w:val="(\d+)"/.exec(c[1]);
      const text = paragraphsIn(c[1], ctx).join("\n").trim();
      for (let k = 0; k < (span ? Math.max(1, parseInt(span[1], 10)) : 1); k++) cells.push(text);
    }
    rows.push(cells);
  }
  return rows;
}

/** The body's paragraphs and tables, in document order (a table's own paragraphs belong to the table). */
function blocks(documentXml: string, ctx: ImgCtx): Block[] {
  const body = /<w:body\b[^>]*>([\s\S]*)<\/w:body>/.exec(documentXml)?.[1] ?? documentXml;
  const out: Block[] = [];
  const re = /<w:(p|tbl)\b[^>]*?(\/>|>)/g;
  let i = 0;
  while (i < body.length) {
    re.lastIndex = i;
    const m = re.exec(body);
    if (!m) break;
    const tag = m[1];
    if (m[2] === "/>") { out.push({ kind: "p", text: "", pic: false, math: false }); i = re.lastIndex; continue; }
    const close = `</w:${tag}>`;
    let end: number;
    if (tag === "p") end = body.indexOf(close, re.lastIndex);
    else { // a table can hold another table: match the closing tag by depth
      let depth = 1, pos = re.lastIndex;
      const t = /<(\/?)w:tbl\b[^>]*?(\/?)>/g;
      end = -1;
      for (t.lastIndex = pos; ; ) { const x = t.exec(body); if (!x) break; if (x[2] === "/") continue; depth += x[1] ? -1 : 1; if (depth === 0) { end = x.index; break; } }
      pos = 0;
    }
    if (end < 0) break;
    const inner = body.slice(re.lastIndex, end);
    const before = ctx.unsupported.length + ctx.tooBig.length;
    const block: Block = tag === "p" ? { kind: "p", text: paragraphText(inner, ctx), pic: false, math: hasEquation(inner) } : { kind: "tbl", rows: tableRows(inner, ctx), pic: false, math: hasEquation(inner) };
    block.pic = ctx.unsupported.length + ctx.tooBig.length > before;
    out.push(block);
    i = end + close.length;
  }
  return out;
}

export class DocxError extends Error {}

export interface ParseOptions { /** Which paper this is. CAT expects 68 questions in sections of 24, 22 and 22; XAT 95 in 26, 21, 28 and 20 with five options each; SNAP expects 60. */ exam?: "SNAP" | "CAT" | "XAT" }

export function parseMockDocx(bytes: Uint8Array, opts: ParseOptions = {}): ParsedMock {
  let files: Record<string, Uint8Array>;
  try { files = unzipSync(bytes, { filter: (f) => f.name === "word/document.xml" || f.name === "word/_rels/document.xml.rels" || f.name.startsWith("word/media/") }); } catch { throw new DocxError("That doesn't look like a Word (.docx) file."); }
  const doc = files["word/document.xml"];
  if (!doc) throw new DocxError("That doesn't look like a Word (.docx) file.");
  const rels = new Map<string, string>();
  const relXml = files["word/_rels/document.xml.rels"] ? strFromU8(files["word/_rels/document.xml.rels"]) : "";
  for (const m of relXml.matchAll(/<Relationship\b([^>]*)\/?>/g)) {
    const id = /\bId="([^"]+)"/.exec(m[1])?.[1], target = /\bTarget="([^"]+)"/.exec(m[1])?.[1];
    if (id && target) rels.set(id, target);
  }
  const ctx: ImgCtx = { rels, media: files, images: [], byPath: new Map(), unsupported: [], tooBig: [] };
  const items = blocks(strFromU8(doc), ctx);

  let title: string | null = null;
  const warnings: string[] = [];
  const flagged = new Set<string>();
  type Q = { number: number; kind: "MCQ" | "TITA"; stem: string[]; options: string[]; context: { lines: string[]; table: string[][] | null } | null; setFrom: number | null };
  const secs: { name: string; questions: Q[] }[] = [];
  let curSec: { name: string; questions: Q[] } | null = null;
  let curQ: Q | null = null;
  let setCtx: { from: number; to: number; context: { lines: string[]; table: string[][] | null } } | null = null;
  const key = new Map<number, number>();
  const keyText = new Map<number, string>();
  type Sol = { answer: number; /** The typed answer of a TITA question. */ typed: string | null; text: string; lines: string[] };
  const sols = new Map<number, Sol>();
  let curSol: Sol | null = null;
  let phase: "paper" | "key" | "solutions" = "paper";
  const closeQ = () => { if (curQ && curSec) curSec.questions.push(curQ); curQ = null; };

  for (const it of items) {
    if (it.kind === "tbl") {
      const rows = it.rows;
      const head = rows[0]?.map((c) => stripMarkup(c).toLowerCase()) ?? [];
      if ((it.pic || it.math) && phase === "paper") flagged.add(curQ ? `Q${curQ.number}` : curSec ? `the intro of ${curSec.name}` : "the instructions");
      if (phase === "key" && rows.length && head[0] === "q" && head[1] === "ans") {
        const width = head.includes("level") ? 3 : 2;
        for (const r of rows.slice(1)) for (let i = 0; i < r.length - 1; i += width) {
          const n = stripMarkup(r[i]).trim(), a = stripMarkup(r[i + 1]).trim().toLowerCase();
          if (/^\d+$/.test(n) && LETTER.includes(a) && a.length === 1) key.set(Number(n), LETTER.indexOf(a));
          else if (/^\d+$/.test(n) && a) keyText.set(Number(n), stripMarkup(r[i + 1]).trim());
        }
      } else if (phase === "paper" && rows.length && head[0] === "section") {
        // the summary table at the top
      } else if (phase === "paper") {
        const target = setCtx && curQ === null ? setCtx : curQ;
        if (target) {
          if (target.context) target.context.table = rows;
          else (target as Q).context = { lines: [], table: rows };
        }
      }
      continue;
    }
    const raw = it.text.replace(/\s+$/, "");
    const s = raw.trim();
    if ((it.pic || it.math) && phase === "paper") flagged.add(curQ ? `Q${curQ.number}` : curSec ? `the intro of ${curSec.name}` : "the instructions");
    if (!s) continue;
    if (title === null && phase === "paper" && s.includes("Mock")) title = stripMarkup(s);
    if (stripMarkup(s) === "Answer Key" && phase === "paper") { closeQ(); phase = "key"; continue; }
    if (stripMarkup(s) === "Detailed Solutions") { phase = "solutions"; continue; }
    if (phase === "paper") {
      let m = SECTION.exec(s);
      if (m) { closeQ(); setCtx = null; curSec = { name: stripMarkup(m[2]).trim(), questions: [] }; secs.push(curSec); continue; }
      if (!curSec) continue;
      m = SETDIR.exec(s) ?? SETDIR_FOR.exec(s);
      if (m) { closeQ(); setCtx = { from: Number(m[1]), to: Number(m[2]), context: { lines: [s], table: null } }; continue; }
      m = QSTART.exec(s);
      if (m) {
        closeQ();
        const n = Number(m[1]);
        let ctx: Q["context"] = null;
        let setFrom: number | null = null;
        if (setCtx && setCtx.from <= n && n <= setCtx.to) { ctx = JSON.parse(JSON.stringify(setCtx.context)); setFrom = setCtx.from; }
        else if (setCtx && n > setCtx.to) setCtx = null;
        const tag = KIND_TAG.exec(m[2]);
        curQ = { number: n, kind: tag ? (tag[1] as "MCQ" | "TITA") : "MCQ", stem: [tag ? m[2].slice(tag[0].length) : m[2]], options: [], context: ctx, setFrom };
        continue;
      }
      m = OPTION.exec(s);
      if (m && curQ) { curQ.options.push(m[2].trim()); continue; }
      if (curQ && TITA_BLANK.test(stripMarkup(s))) continue;
      if (curQ && curQ.options.length === 0) curQ.stem.push(raw.replace(/^\n+|\n+$/g, ""));
      else if (!curQ && setCtx) setCtx.context.lines.push(s);
      else if (curQ) warnings.push(`Q${curQ.number}: text after its options was left out: “${stripMarkup(s).slice(0, 60)}”. Put it before the options if it belongs to the question.`);
    } else if (phase === "solutions") {
      if (SECTION.test(stripMarkup(s))) continue;
      const m = SOLUTION.exec(stripMarkup(s));
      if (m) { curSol = { answer: LETTER.indexOf(m[2]), typed: null, text: stripMarkup(m[3]).trim(), lines: [] }; sols.set(Number(m[1]), curSol); continue; }
      const t = SOLUTION_TITA.exec(stripMarkup(s));
      if (t) { curSol = { answer: -1, typed: t[2].trim(), text: "", lines: [] }; sols.set(Number(t[1]), curSol); continue; }
      if (curSol) curSol.lines.push(s);
    }
  }
  closeQ();

  // A shared chart or table that Word placed inside the FIRST question of a data set ("Study the chart and answer the THREE questions...")
  // belongs to every question in the set: move it into the set's shared passage, so question 2 and 3 show it too.
  // Only when the other questions of the set carry no picture or table of their own (otherwise each is its own).
  const IMG_TOKEN = /\[\[img:\d+(?:\|\d+)?\]\]/g;
  const groups = new Map<number, Q[]>();
  for (const sec of secs) for (const q of sec.questions) if (q.setFrom !== null) groups.set(q.setFrom, [...(groups.get(q.setFrom) ?? []), q]);
  for (const [from, qs] of groups) {
    const first = qs.find((q) => q.number === from);
    if (!first || qs.length < 2) continue;
    const others = qs.filter((q) => q !== first);
    const stemText = first.stem.join("\n");
    const tokens = stemText.match(IMG_TOKEN) ?? [];
    if (tokens.length && others.every((q) => !(q.stem.join("\n").match(IMG_TOKEN) ?? []).length)) {
      first.stem = stemText.replace(IMG_TOKEN, "").replace(/\n{2,}/g, "\n").replace(/\s+$/, "").split("\n");
      for (const q of qs) { q.context = q.context ?? { lines: [], table: null }; q.context.lines = [...q.context.lines, ...tokens]; }
    }
    if (first.context?.table && others.every((q) => !q.context?.table)) for (const q of others) { q.context = q.context ?? { lines: [], table: null }; q.context.table = first.context.table; }
  }

  const problems: string[] = [];
  let total = 0;
  const norm = (t: string) => stripMarkup(t).replace(/\s+/g, " ").trim().replace(/[.\s]+$/, "").toLowerCase();
  const optionCount = opts.exam === "XAT" ? 5 : 4;
  const out: ParsedSection[] = secs.map((sec) => ({
    name: sec.name,
    questions: sec.questions.map((q) => {
      const n = q.number; total++;
      const stem = q.stem.join("\n").trim();
      if (!stem) problems.push(`Q${n}: the question text is empty`);
      const sol = sols.get(n);
      if (q.kind === "TITA") {
        if (q.options.length > 0) problems.push(`Q${n}: tagged [TITA] but it has options (a type-in question has none)`);
        const typedKey = keyText.get(n) ?? sol?.typed ?? null;
        if (!typedKey) problems.push(`Q${n}: no answer in the key`);
        if (!sol) problems.push(`Q${n}: no solution`);
        else {
          if (keyText.get(n) && sol.typed && normaliseTita(keyText.get(n)) !== normaliseTita(sol.typed)) problems.push(`Q${n}: key says ${keyText.get(n)} but the solution says ${sol.typed}`);
          if (!sol.lines.join("\n").trim()) warnings.push(`Q${n}: the solution has no explanation text`);
        }
        return { number: n, stem, options: [], correct: 0, correctText: typedKey, kind: "TITA" as const, explanation: sol ? (sol.lines.join("\n").trim() || null) : null, context: q.context };
      }
      if (q.options.length !== optionCount) problems.push(`Q${n}: ${q.options.length} options (needs exactly ${optionCount}, written (a) to (${LETTER[optionCount - 1]}))`);
      else if (q.options.some((o) => !o.trim())) problems.push(`Q${n}: an option is empty`);
      else if (new Set(q.options.map(norm)).size < optionCount) warnings.push(`Q${n}: two options are identical`);
      if (!key.has(n)) problems.push(`Q${n}: no answer in the key`);
      if (!sol) problems.push(`Q${n}: no solution`);
      else if (sol.answer < 0) problems.push(`Q${n}: the solution gives a typed answer (“${sol.typed}”) but this is a four-option question`);
      else {
        if (key.has(n) && sol.answer !== key.get(n)) problems.push(`Q${n}: key says ${LETTER[key.get(n)!]} but the solution says ${LETTER[sol.answer]}`);
        const opt = q.options[sol.answer];
        if (opt !== undefined && sol.text && !(norm(opt) === norm(sol.text) || norm(opt).startsWith(norm(sol.text)) || norm(sol.text).startsWith(norm(opt)))) warnings.push(`Q${n}: the solution names “${stripMarkup(sol.text).slice(0, 50)}” as the answer, but option (${LETTER[sol.answer]}) reads “${stripMarkup(opt).slice(0, 50)}”`);
        const expl = sol.lines.join("\n");
        if (!expl.trim()) warnings.push(`Q${n}: the solution has no explanation text`);
        const right = /Why ([A-E])\b(?!\s*not)/g, notRight = /Why not ([A-E])\b/g;
        for (let m = right.exec(expl); m; m = right.exec(expl)) if (m[1].toLowerCase() !== LETTER[sol.answer]) warnings.push(`Q${n}: the explanation says “Why ${m[1]}” but the answer is (${LETTER[sol.answer]})`);
        for (let m = notRight.exec(expl); m; m = notRight.exec(expl)) if (m[1].toLowerCase() === LETTER[sol.answer]) warnings.push(`Q${n}: the explanation says “Why not ${m[1]}” about the correct answer`);
      }
      const correct = key.get(n) ?? (sol && sol.answer >= 0 ? sol.answer : 0);
      return { number: n, stem, options: q.options, correct, correctText: null, kind: "MCQ" as const, explanation: sol ? (sol.lines.join("\n").trim() || null) : null, context: q.context };
    }),
  }));
  const all = out.flatMap((s) => s.questions);
  const nums = all.map((q) => q.number).sort((a, b) => a - b);
  if (nums.some((n, i) => n !== i + 1)) problems.push(`question numbers are not 1..${nums.length} (found ${nums.slice(0, 6).join(", ")}…)`);
  if (out.length === 0) problems.push("No sections found. Each section should start with a line like “Section 1: General English”.");
  for (const n of [...sols.keys()]) if (!all.some((q) => q.number === n)) warnings.push(`The solutions include Q${n}, which isn't in the question paper`);
  for (const n of [...key.keys()]) if (!all.some((q) => q.number === n)) warnings.push(`The answer key includes Q${n}, which isn't in the question paper`);
  if (opts.exam === "CAT") {
    if (total > 0 && total !== 68) warnings.push(`This paper has ${total} questions; the real CAT has 68.`);
    const want = [24, 22, 22];
    if (out.length !== 3) warnings.push(`This paper has ${out.length} sections; CAT has 3 (VARC, DILR and Quantitative Ability, in that order).`);
    else out.forEach((sec, i) => { if (sec.questions.length !== want[i]) warnings.push(`Section ${i + 1} (${sec.name}) has ${sec.questions.length} questions; CAT has ${want[i]} here.`); });
  } else if (opts.exam === "XAT") {
    if (total > 0 && total !== 95) warnings.push(`This paper has ${total} questions; this XAT format has 95 (75 in Part 1 and 20 of General Knowledge).`);
    const want = [26, 21, 28, 20];
    if (out.length !== 4) warnings.push(`This paper has ${out.length} sections; XAT has 4 (Verbal & Logical Reasoning, Decision Making, Quantitative Aptitude & DI, then General Knowledge as Part 2).`);
    else out.forEach((sec, i) => { if (sec.questions.length !== want[i]) warnings.push(`Section ${i + 1} (${sec.name}) has ${sec.questions.length} questions; this XAT format has ${want[i]} here.`); });
  } else if (total > 0 && total !== 60) warnings.push(`This paper has ${total} questions; the real SNAP has 60.`);
  if (total >= 20) {
    const count = Array.from({ length: optionCount }, () => 0);
    for (const q of all) if (q.kind === "MCQ") count[q.correct]++;
    const hi = count.indexOf(Math.max(...count)), lo = count.indexOf(Math.min(...count));
    if (count[hi] / total >= 0.4) warnings.push(`Answers are bunched: ${count[hi]} of ${total} are (${LETTER[hi]}). Students can guess the pattern; consider re-ordering options.`);
    else if (count[lo] / total <= 0.08) warnings.push(`Option (${LETTER[lo]}) is the answer only ${count[lo]} time${count[lo] === 1 ? "" : "s"} in ${total}. Students can guess the pattern.`);
  }
  const seen = new Map<string, number>();
  for (const q of all) { const k = norm(q.stem + "|" + JSON.stringify(q.context?.lines ?? [])); if (k.length > 30) { const prev = seen.get(k); if (prev) warnings.push(`Q${q.number} repeats Q${prev}`); else seen.set(k, q.number); } }
  if (flagged.size) warnings.push(`A picture that can't be used, or a Word equation, is in ${[...flagged].slice(0, 6).join(", ")}${flagged.size > 6 ? "…" : ""}. Pictures must be PNG or JPG (paste them into Word as a picture); equations can't be shown, so write them as plain text.`);
  if (ctx.tooBig.length) problems.push(`A picture is larger than ${MAX_IMAGE_BYTES / 1024 / 1024} MB (${[...new Set(ctx.tooBig)].slice(0, 3).join(", ")}). Shrink it in Word and upload again.`);
  const totalImageBytes = ctx.images.reduce((n, i) => n + i.bytes.length, 0);
  if (totalImageBytes > MAX_IMAGES_TOTAL_BYTES) problems.push(`The pictures add up to ${(totalImageBytes / 1024 / 1024).toFixed(1)} MB (the limit is ${MAX_IMAGES_TOTAL_BYTES / 1024 / 1024} MB). Shrink some in Word and upload again.`);
  return { title, sections: out, problems, warnings, total, images: ctx.images };
}
