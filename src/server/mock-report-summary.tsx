import { Circle, G, Line, Page, Path, Rect, Svg, Text, View, StyleSheet } from "@react-pdf/renderer";
import { MISS_LABEL, mmss, paceSec, type MissKind } from "@/lib/mock-analysis";
import { takeaways, verdict } from "@/lib/mock-insights";
import { headline, marksWaterfall, sectionStats } from "@/lib/mock-story";
import { topicLabel } from "@/lib/mock-topics";
import type { ResultView } from "@/server/mocks";
import { PdfMark } from "@/server/pdf-mark";
import { pdfSafe } from "@/server/mock-report-pdf";

/**
 * The analysis part of the PDF: a cover with the score, then a second page for time, topics and the paper map. It follows the on-screen
 * page: the same story told in the same order, drawn with plain shapes. (No line heights anywhere: react-pdf's layout can crash on them.)
 */
const K = { night: "#0F0C09", cream: "#FBF9F6", ink: "#16130F", body: "#3A332B", muted: "#6F655A", faint: "#9A9186", line: "#E4DED4", soft: "#F7F4EE", oxblood: "#7A1F2B", gold: "#B07A1E", goldLight: "#E6B85C", teal: "#17665F", tealTint: "#E3F1EE", track: "#EDE8DF", greyBar: "#B9B0A3" };
const marks = (n: number) => String(Math.round(n * 100) / 100);
const IST = "Asia/Kolkata";

const s = StyleSheet.create({
  band: { backgroundColor: K.night, paddingTop: 34, paddingHorizontal: 38, paddingBottom: 26 },
  brandRow: { flexDirection: "row", alignItems: "center" },
  brand: { fontFamily: "Helvetica-Bold", fontSize: 11, color: K.cream, marginLeft: 7 },
  eyebrow: { fontFamily: "Helvetica-Bold", fontSize: 8, color: K.goldLight, letterSpacing: 1.4, marginTop: 26 },
  verdict: { fontFamily: "Helvetica-Bold", fontSize: 40, color: K.cream, marginTop: 6 },
  line: { fontSize: 10.5, color: "#C9C0B4", marginTop: 6, maxWidth: 290 },
  who: { fontSize: 8.5, color: "#9A9186", marginTop: 14 },
  strip: { flexDirection: "row", borderBottomWidth: 0.7, borderBottomColor: K.line },
  stat: { flexGrow: 1, flexBasis: 0, paddingVertical: 12, paddingHorizontal: 14, borderLeftWidth: 0.7, borderLeftColor: K.line },
  statL: { fontSize: 7, color: K.muted, letterSpacing: 0.9 },
  statV: { fontFamily: "Helvetica-Bold", fontSize: 17, color: K.ink, marginTop: 3 },
  statN: { fontSize: 7.5, color: K.faint, marginTop: 2 },
  body: { paddingHorizontal: 38 },
  h2: { fontFamily: "Helvetica-Bold", fontSize: 13, color: K.ink, marginTop: 20 },
  h2n: { fontFamily: "Helvetica-Bold", fontSize: 8, color: K.oxblood, letterSpacing: 1.2 },
  lead: { fontSize: 8.8, color: K.muted, marginTop: 3, maxWidth: 380 },
  story: { fontSize: 9.5, color: K.ink, marginTop: 10, paddingLeft: 9, borderLeftWidth: 2, borderLeftColor: K.gold, maxWidth: 400 },
  wfRow: { flexDirection: "row", alignItems: "center", marginTop: 9 },
  wfLabel: { width: 118 },
  wfName: { fontFamily: "Helvetica-Bold", fontSize: 9.5, color: K.ink },
  wfDetail: { fontSize: 7.5, color: K.faint, marginTop: 1 },
  wfTrack: { flexGrow: 1, height: 12, backgroundColor: K.track, borderRadius: 6, position: "relative" },
  wfVal: { width: 52, textAlign: "right", fontFamily: "Helvetica-Bold", fontSize: 12 },
  secRow: { marginTop: 13 },
  secHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  secName: { fontFamily: "Helvetica-Bold", fontSize: 9.8, color: K.ink, maxWidth: 380 },
  secPct: { fontFamily: "Helvetica-Bold", fontSize: 19 },
  secBar: { flexDirection: "row", height: 8, borderRadius: 4, backgroundColor: K.track, marginTop: 5, overflow: "hidden" },
  secMeta: { fontSize: 8, color: K.muted, marginTop: 4 },
  step: { flexDirection: "row", marginTop: 11 },
  stepL: { width: 30, fontFamily: "Helvetica-Bold", fontSize: 22 },
  stepT: { fontFamily: "Helvetica-Bold", fontSize: 10.5, color: K.ink },
  stepB: { fontSize: 9, color: K.body, marginTop: 2, maxWidth: 400 },
  page: { paddingTop: 36, paddingBottom: 46, paddingHorizontal: 38, fontSize: 9.5, color: K.body, fontFamily: "Helvetica" },
  areaRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  areaName: { width: 190, fontSize: 9, color: K.ink },
  areaTrack: { flexGrow: 1, height: 7, backgroundColor: K.track, borderRadius: 4, overflow: "hidden" },
  areaVal: { width: 44, textAlign: "right", fontFamily: "Helvetica-Bold", fontSize: 9, color: K.ink },
  tiles: { flexDirection: "row", flexWrap: "wrap", marginTop: 6 },
  tile: { width: 18, height: 18, borderRadius: 9, marginRight: 4, marginBottom: 4, alignItems: "center", justifyContent: "center" },
  tileN: { fontFamily: "Helvetica-Bold", fontSize: 7.5 },
  secLabel: { fontFamily: "Helvetica-Bold", fontSize: 7.5, color: K.muted, letterSpacing: 0.8, marginTop: 10 },
  miss: { flexDirection: "row", marginTop: 9 },
  missN: { width: 32, fontFamily: "Helvetica-Bold", fontSize: 20 },
  missT: { fontFamily: "Helvetica-Bold", fontSize: 9.8, color: K.ink },
  missH: { fontSize: 8.5, color: K.body, marginTop: 1, maxWidth: 390 },
  note: { fontSize: 8, color: K.faint, marginTop: 10 },
  footer: { position: "absolute", bottom: 18, left: 38, right: 38, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: K.muted },
});

/** The score as a ring: a dim full circle and a gold arc for the share of the marks you kept. */
function Ring({ frac, size = 118 }: { frac: number; size?: number }) {
  const c = size / 2, r = c - 9, f = Math.max(0, Math.min(0.9995, frac));
  const a = -Math.PI / 2 + f * Math.PI * 2;
  const x = c + r * Math.cos(a), y = c + r * Math.sin(a);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle cx={c} cy={c} r={r} stroke="#3A332B" strokeWidth={9} fill="none" />
      {f > 0.004 && <Path d={`M ${c} ${c - r} A ${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`} stroke={K.goldLight} strokeWidth={9} fill="none" strokeLinecap="round" />}
    </Svg>
  );
}

/** One dot per question: height is the time it took, colour is how it went, the dashed line is an even pace. */
function TimeDots({ points, pace }: { points: { n: number; t: number; o: "correct" | "wrong" | "skipped" }[]; pace: number }) {
  const W = 519, H = 120, L = 6, B = 14, T = 6;
  const max = Math.max(pace * 3, Math.min(Math.max(...points.map((p) => p.t), 1), pace * 5));
  const bw = (W - L * 2) / points.length;
  const y = (t: number) => H - B - (Math.min(t, max) / max) * (H - B - T);
  const col = { correct: K.teal, wrong: K.oxblood, skipped: K.faint } as const;
  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Line x1={L} x2={W - L} y1={H - B} y2={H - B} stroke={K.line} strokeWidth={0.8} />
      <Line x1={L} x2={W - L} y1={y(pace)} y2={y(pace)} stroke={K.gold} strokeWidth={1} strokeDasharray="4 3" />
      {points.map((p, i) => {
        const cx = L + i * bw + bw / 2, cy = y(p.t);
        return (
          <G key={p.n}>
            <Rect x={cx - 0.5} y={cy} width={1} height={Math.max(0.5, H - B - cy)} fill={col[p.o]} opacity={0.35} />
            <Circle cx={cx} cy={cy} r={2.4} fill={p.o === "skipped" ? "#FFFFFF" : col[p.o]} stroke={col[p.o]} strokeWidth={0.9} />
          </G>
        );
      })}
    </Svg>
  );
}

const FOOT = (stamp: string) => (
  <View style={s.footer} fixed><Text>{stamp}</Text><Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} /></View>
);

type PageSize = "A4" | [number, number];

/** The cover and the analysis page share the same numbers; this works them out once. */
function useSummary(r: ResultView) {
  const a = r.analysis;
  const pace = paceSec(r.mock.durationMin * 60, a.results.length);
  const v = verdict(a.score, a.maxScore);
  const w = marksWaterfall(a);
  const secs = sectionStats(a, pace);
  const insights = takeaways(a, pace);
  const n = a.correct + a.wrong + a.skipped;
  const when = r.submittedAt ? new Intl.DateTimeFormat("en-IN", { timeZone: IST, day: "numeric", month: "short", year: "numeric" }).format(r.submittedAt) : "";
  const p = a.maxScore > 0 ? Math.max(0, a.score / a.maxScore) : 0;
  const tone = (pct: number) => (pct >= 70 ? K.teal : pct >= 40 ? K.gold : K.oxblood);
  const kinds = (Object.keys(MISS_LABEL) as MissKind[]).filter((k) => a.misses[k].length > 0);
  const revisit = a.byTopic.filter((t) => t.b.correct < t.b.total).slice(0, 10);
  const sections = [...new Set(a.results.map((x) => x.sectionName))];
  const stats = [
    { l: "ACCURACY", v: `${a.accuracy}%`, n: `${a.correct} of ${a.attempted} attempted right` },
    { l: "ATTEMPTED", v: `${a.attempted} of ${n}`, n: `${a.attemptRate}% of the paper` },
    { l: "TIME USED", v: mmss(a.timeUsedSec), n: `of ${r.mock.durationMin}:00` },
    { l: "RIGHT / WRONG / BLANK", v: `${a.correct} / ${a.wrong} / ${a.skipped}`, n: a.negativeLost > 0 ? `${marks(a.negativeLost)} marks lost to wrong answers` : "no negative marking" },
  ];
  type Row = { key: string; label: string; detail: string; from: number; width: number; val: string; color: string };
  const rows: Row[] = [
    { key: "t", label: "Full marks", detail: "A perfect paper", from: 0, width: 100, val: marks(w.total), color: K.ink },
    ...w.steps.map((st, k) => {
      const before = w.total - w.steps.slice(0, k).reduce((x, y) => x + y.marks, 0);
      return { key: st.key, label: st.label, detail: pdfSafe(st.detail), from: Math.max(0, ((before - st.marks) / w.total) * 100), width: (st.marks / w.total) * 100, val: `-${marks(st.marks)}`, color: st.key === "wrong" ? K.oxblood : st.key === "skip" ? K.gold : K.greyBar };
    }),
    { key: "s", label: "Your score", detail: "What you kept", from: 0, width: Math.max(0, (w.score / w.total) * 100), val: marks(w.score), color: K.teal },
  ];

  return { a, pace, v, w, secs, insights, n, when, p, tone, kinds, revisit, sections, stats, rows };
}

export function CoverPage({ r, student, stamp, size = "A4" }: { r: ResultView; student: { name: string; email: string }; stamp: string; size?: PageSize }) {
  const { a, v, secs, n, when, p, tone, stats, rows } = useSummary(r);
  void n;
  return (
      <Page size={size} style={{ fontSize: 9.5, color: K.body, fontFamily: "Helvetica", paddingBottom: 46 }}>
        <View style={s.band}>
          <View style={s.brandRow}><PdfMark height={22} tone="paper" /><Text style={s.brand}>The Converts Club</Text></View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View>
              <Text style={s.eyebrow}>{pdfSafe(r.mock.title).toUpperCase()}  /  YOUR ANALYSIS</Text>
              <Text style={s.verdict}>{pdfSafe(v.word)}.</Text>
              <Text style={s.line}>{pdfSafe(v.line)}</Text>
              <Text style={s.who}>{pdfSafe(student.name)}  /  {when}  /  {r.mock.durationMin} minutes  /  {a.results.length} questions</Text>
            </View>
            <View style={{ width: 118, height: 118 }}>
              <Ring frac={p} />
              <View style={{ position: "absolute", top: 0, left: 0, width: 118, height: 118, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 26, color: K.cream }}>{marks(a.score)}</Text>
                <Text style={{ fontSize: 8.5, color: "#9A9186", marginTop: 1 }}>out of {a.maxScore}</Text>
              </View>
            </View>
          </View>
        </View>
        <View style={s.strip}>{stats.map((x, i) => (
          <View key={x.l} style={[s.stat, i === 0 ? { borderLeftWidth: 0, paddingLeft: 38 } : {}]}><Text style={s.statL}>{x.l}</Text><Text style={s.statV}>{x.v}</Text><Text style={s.statN}>{pdfSafe(x.n)}</Text></View>
        ))}</View>

        <View style={s.body}>
          <Text style={s.story}>{pdfSafe(headline(a))}</Text>

          <Text style={[s.h2n, { marginTop: 18 }]}>01</Text>
          <Text style={[s.h2, { marginTop: 1 }]}>Where your marks went</Text>
          {rows.map((x) => (
            <View key={x.key} style={s.wfRow} wrap={false}>
              <View style={s.wfLabel}><Text style={s.wfName}>{x.label}</Text><Text style={s.wfDetail}>{x.detail}</Text></View>
              <View style={s.wfTrack}><View style={{ position: "absolute", top: 0, bottom: 0, left: `${x.from}%`, width: `${Math.max(x.width, 1.5)}%`, backgroundColor: x.color, borderRadius: 6 }} /></View>
              <Text style={[s.wfVal, { color: x.color === K.greyBar ? K.muted : x.color }]}>{x.val}</Text>
            </View>
          ))}

          <Text style={[s.h2n, { marginTop: 20 }]}>02</Text>
          <Text style={[s.h2, { marginTop: 1 }]}>Section by section</Text>
          {secs.map((x) => (
            <View key={x.name} style={s.secRow} wrap={false}>
              <View style={s.secHead}><Text style={s.secName}>{pdfSafe(x.name)}</Text><Text style={[s.secPct, { color: tone(x.pct) }]}>{x.pct}%</Text></View>
              <View style={s.secBar}>
                <View style={{ width: `${(x.correct / (x.total || 1)) * 100}%`, backgroundColor: K.teal }} />
                <View style={{ width: `${(x.wrong / (x.total || 1)) * 100}%`, backgroundColor: K.oxblood }} />
                <View style={{ width: `${(x.skipped / (x.total || 1)) * 100}%`, backgroundColor: K.greyBar }} />
              </View>
              <Text style={s.secMeta}>{marks(x.score)} of {x.max} marks  /  {x.correct} right, {x.wrong} wrong, {x.skipped} blank  /  attempted {x.attemptPct}%{x.accuracy !== null ? `, ${x.accuracy}% accurate` : ""}  /  {x.secPerQ}s a question (pace {x.pace}s)</Text>
            </View>
          ))}
        </View>
        {FOOT(stamp)}
      </Page>
  );
}

export function AnalysisPage({ r, stamp, size = "A4" }: { r: ResultView; stamp: string; size?: PageSize }) {
  const { a, pace, insights, tone, revisit } = useSummary(r);
  return (
      <Page size={size} style={s.page}>
        <Text style={s.h2n}>03</Text>
        <Text style={[s.h2, { marginTop: 1 }]}>What to do next</Text>
        <Text style={s.lead}>The few things that would move your score the most, in order.</Text>
        {insights.map((x, i) => (
          <View key={x.title} style={s.step} wrap={false}>
            <Text style={[s.stepL, { color: x.tone === "good" ? K.teal : x.tone === "bad" ? K.oxblood : K.gold }]}>{"ABCDEFGH"[i]}</Text>
            <View><Text style={s.stepT}>{pdfSafe(x.title)}</Text><Text style={s.stepB}>{pdfSafe(x.body)}</Text></View>
          </View>
        ))}

        <Text style={[s.h2n, { marginTop: 22 }]}>04</Text>
        <Text style={[s.h2, { marginTop: 1 }]}>Where your time went</Text>
        <Text style={s.lead}>One dot for every question. The dashed line is an even share of the clock: about {Math.round(pace)} seconds a question. Teal is right, red is wrong, hollow is blank.</Text>
        <View style={{ marginTop: 8 }} wrap={false}><TimeDots points={a.results.map((x) => ({ n: x.number, t: x.timeSec, o: x.outcome }))} pace={pace} /></View>
        {r.tabSwitches > 0 && <Text style={s.note}>You left the exam tab {r.tabSwitches} time{r.tabSwitches === 1 ? "" : "s"}. On the real exam that is not possible.</Text>}

        <Text style={[s.h2n, { marginTop: 22 }]}>05</Text>
        <Text style={[s.h2, { marginTop: 1 }]}>Where to work</Text>
        <View wrap={false}>
          {a.byArea.slice(0, 7).map((t) => {
            const pc = t.b.total ? Math.round((t.b.correct / t.b.total) * 100) : 0;
            return (
              <View key={t.name} style={s.areaRow}>
                <Text style={s.areaName}>{pdfSafe(t.name)}</Text>
                <View style={s.areaTrack}><View style={{ width: `${Math.max(pc, 3)}%`, height: 7, backgroundColor: tone(pc), borderRadius: 4 }} /></View>
                <Text style={s.areaVal}>{t.b.correct} of {t.b.total}</Text>
              </View>
            );
          })}
        </View>
        {revisit.length > 0 && <Text style={s.note}>Topics to revisit: {pdfSafe(revisit.map((t) => topicLabel("", t.name) ?? t.name).join(", "))}.</Text>}

        {FOOT(stamp)}
      </Page>
  );
}

export function PaperPage({ r, stamp, size = "A4" }: { r: ResultView; stamp: string; size?: PageSize }) {
  const { a, kinds, sections } = useSummary(r);
  return (
    <Page size={size} style={s.page}>
        <Text style={s.h2n}>06</Text>
        <Text style={[s.h2, { marginTop: 1 }]}>Your paper at a glance</Text>
        <View wrap={false}>
          {sections.map((sec) => (
            <View key={sec}>
              <Text style={s.secLabel}>{pdfSafe(sec).toUpperCase()}</Text>
              <View style={s.tiles}>
                {a.results.filter((x) => x.sectionName === sec).map((x) => (
                  <View key={x.number} style={[s.tile, x.outcome === "correct" ? { backgroundColor: K.teal } : x.outcome === "wrong" ? { backgroundColor: K.oxblood } : { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: K.greyBar }]}>
                    <Text style={[s.tileN, { color: x.outcome === "skipped" ? K.muted : "#FFFFFF" }]}>{x.number}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {kinds.length > 0 && (
          <View wrap={false}>
            <Text style={[s.h2, { marginTop: 18, fontSize: 11.5 }]}>Why marks were lost</Text>
            {kinds.map((k) => (
              <View key={k} style={s.miss}>
                <Text style={[s.missN, { color: ["rushed", "sink", "second-guess", "approach"].includes(k) ? K.oxblood : K.gold }]}>{a.misses[k].length}</Text>
                <View><Text style={s.missT}>{MISS_LABEL[k].title}</Text><Text style={s.missH}>{pdfSafe(MISS_LABEL[k].hint)}</Text><Text style={[s.missH, { color: K.faint }]}>Questions {a.misses[k].join(", ")}</Text></View>
              </View>
            ))}
            <Text style={s.note}>These labels are inferred from time spent and answer changes. They show where to look; they are not a verdict.</Text>
          </View>
        )}
        {FOOT(stamp)}
      </Page>
  );
}

export function SummaryPages({ r, student, stamp }: { r: ResultView; student: { name: string; email: string }; stamp: string }) {
  return (
    <>
      <CoverPage r={r} student={student} stamp={stamp} />
      <AnalysisPage r={r} stamp={stamp} />
      <PaperPage r={r} stamp={stamp} />
    </>
  );
}
