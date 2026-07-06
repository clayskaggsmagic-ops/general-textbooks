#!/usr/bin/env node
// Build a styled LSAT question-family answer key (.docx) from a classifications.json.
//
//   node build_answer_key.js classifications.json [output.docx]
//
// Requires: npm install docx
// Data format: see ../references/data-format.md

const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, PageBreak
} = require("docx");
const fs = require("fs");

// --- args ---
const inPath = process.argv[2];
const outPath = process.argv[3] || "LSAT_Family_Answer_Key.docx";
if (!inPath) {
  console.error("usage: node build_answer_key.js classifications.json [output.docx]");
  process.exit(1);
}
const data = JSON.parse(fs.readFileSync(inPath, "utf8"));

const FAM = {
  PD: { label: "Positive Down", short: "Pos Down", fill: "E4EFE0" },
  PU: { label: "Positive Up",   short: "Pos Up",   fill: "E1EBF5" },
  ND: { label: "Negative Down", short: "Neg Down", fill: "F6E7E4" },
  NU: { label: "Negative Up",   short: "Neg Up",   fill: "F3ECDA" },
};

// --- validate ---
let bad = 0;
(data.sections || []).forEach(s => (s.rows || []).forEach(r => {
  if (!FAM[r.family]) { console.error(`  ! bad family "${r.family}" at ${s.name} Q${r.q}`); bad++; }
  if (s.explain && !r.why) console.error(`  ! missing "why" at ${s.name} Q${r.q}`);
}));
if (bad) { console.error(`${bad} rows have an invalid family key (must be PD/PU/ND/NU)`); process.exit(1); }

const FONT = "Calibri";
const DXA = WidthType.DXA;
const thin = { style: BorderStyle.SINGLE, size: 4, color: "D9D9D9" };
const allBorders = { top: thin, bottom: thin, left: thin, right: thin, insideHorizontal: thin, insideVertical: thin };

function cell(children, width, fill) {
  return new TableCell({
    width: { size: width, type: DXA },
    shading: fill ? { type: ShadingType.CLEAR, color: "auto", fill } : undefined,
    margins: { top: 40, bottom: 40, left: 90, right: 90 },
    verticalAlign: "center",
    children: Array.isArray(children) ? children : [children],
  });
}
function txt(text, o = {}) {
  return new Paragraph({
    alignment: o.align || AlignmentType.LEFT,
    spacing: o.spacing || { after: 0 },
    children: [new TextRun({ text: text == null ? "" : String(text), font: FONT, size: o.size || 18, bold: !!o.bold, color: o.color || "000000", italics: !!o.italics })],
  });
}
const r = (text, o = {}) => new TextRun({ text, font: FONT, size: 20, ...o });
const heading = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 260, after: 120 }, children: [new TextRun({ text: t, font: FONT, size: 26, bold: true, color: "2E4A62" })] });
const subheading = (t) => new Paragraph({ spacing: { before: 40, after: 140 }, children: [new TextRun({ text: t, font: FONT, size: 18, color: "7A7A7A", italics: true })] });
const body = (t, o = {}) => new Paragraph({ spacing: { after: o.after == null ? 120 : o.after, line: 276 }, children: [new TextRun({ text: t, font: FONT, size: 20, ...o })] });
const bullet = (runs) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 60, line: 264 }, children: runs });

// column layouts
const WN = { q: 620, type: 4560, fam: 1640, ans: 900, note: 1640 };            // plain
const WN_TOTAL = Object.values(WN).reduce((a, b) => a + b, 0);
const WW = { q: 480, type: 2000, fam: 1150, ans: 560, why: 5890 };             // wide
const WW_TOTAL = Object.values(WW).reduce((a, b) => a + b, 0);

function headerRow(wide) {
  const h = (t, w, align) => cell(txt(t, { bold: true, color: "FFFFFF", size: 18, align: align || AlignmentType.LEFT }), w, "2E4A62");
  return wide
    ? new TableRow({ tableHeader: true, children: [h("Q", WW.q, AlignmentType.CENTER), h("Question type (stem signal)", WW.type), h("Family", WW.fam), h("Ans.", WW.ans, AlignmentType.CENTER), h("Why this family — reading the stem", WW.why)] })
    : new TableRow({ tableHeader: true, children: [h("Q", WN.q, AlignmentType.CENTER), h("Question type (stem signal)", WN.type), h("Family", WN.fam), h("Ans.", WN.ans, AlignmentType.CENTER), h("Notes", WN.note)] });
}
function dataRow(row, wide) {
  const fam = FAM[row.family];
  const W = wide ? WW : WN;
  const lastCol = wide
    ? [txt(row.why, { size: 16, color: "3A3A3A" })].concat(row.note ? [txt(row.note, { size: 15, italics: true, color: "9A6A2A" })] : [])
    : [txt(row.note || "", { size: 15, italics: true, color: "7A7A7A" })];
  return new TableRow({ children: [
    cell(txt(row.q, { bold: true, align: AlignmentType.CENTER }), W.q, "FFFFFF"),
    cell(txt(row.type, { size: wide ? 17 : 18 }), W.type, "FFFFFF"),
    cell(txt(fam.short, { bold: true, size: 17 }), W.fam, fam.fill),
    cell(txt(row.ans, { bold: true, align: AlignmentType.CENTER, color: "2E4A62" }), W.ans, "FFFFFF"),
    cell(lastCol, wide ? WW.why : WN.note, "FFFFFF"),
  ]});
}
function sectionTable(section) {
  const wide = !!section.explain;
  return new Table({
    width: { size: wide ? WW_TOTAL : WN_TOTAL, type: DXA },
    columnWidths: wide ? [WW.q, WW.type, WW.fam, WW.ans, WW.why] : [WN.q, WN.type, WN.fam, WN.ans, WN.note],
    borders: allBorders,
    rows: [headerRow(wide), ...section.rows.map(row => dataRow(row, wide))],
  });
}

// tally
const tally = { PD: 0, PU: 0, ND: 0, NU: 0 };
const perSection = data.sections.map(s => {
  const c = { PD: 0, PU: 0, ND: 0, NU: 0 };
  s.rows.forEach(row => { c[row.family]++; tally[row.family]++; });
  return { name: s.name, c, total: s.rows.length };
});
const GRAND = Object.values(tally).reduce((a, b) => a + b, 0);

// ---- assemble ----
const children = [];
children.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: data.title || "LSAT PrepTest", font: FONT, size: 40, bold: true, color: "2E4A62" })] }));
children.push(new Paragraph({ spacing: { after: 20 }, children: [new TextRun({ text: "Question-Family Answer Key", font: FONT, size: 30, bold: true })] }));
children.push(new Paragraph({ spacing: { after: 200 }, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: "2E4A62", space: 6 } }, children: [new TextRun({ text: "Every question classified as Positive Down · Positive Up · Negative Down · Negative Up", font: FONT, size: 19, italics: true, color: "7A7A7A" })] }));

children.push(heading("How this key works"));
children.push(body("Each question is sorted on two axes read straight from the question stem — its sign and its direction — which combine into one of four families. The official credited answer (from the LSAC scoring key) is listed alongside so the sheet doubles as a normal answer key.", { after: 140 }));
children.push(new Paragraph({ spacing: { after: 60 }, children: [r("Sign", { bold: true, size: 21 })] }));
children.push(bullet([r("Positive", { bold: true }), r(" — the correct answer and the stimulus go together (support, agree, match, explain, must-be-true). Most questions are positive absent a clear negative cue.")]));
children.push(bullet([r("Negative", { bold: true }), r(" — they go against each other (weaken, challenge, contradict, must-be-false, cannot-be-true).")]));
children.push(new Paragraph({ spacing: { before: 80, after: 60 }, children: [r("Direction", { bold: true, size: 21 })] }));
children.push(bullet([r("Down", { bold: true }), r(" — the stimulus does the work on the answer: derive/identify it from the trustworthy stimulus, no new information.")]));
children.push(bullet([r("Up", { bold: true }), r(" — the answer does the work on the stimulus: it strengthens, weakens, or supplies a needed assumption, and must bring new information.")]));
children.push(new Paragraph({ spacing: { before: 80, after: 60 }, children: [r("The tests used in the 'Why' column", { bold: true, size: 21 })] }));
children.push(bullet([r("TVA test", { bold: true }), r(" — where does 'if true / if valid / if accepted' sit? On the stimulus ⇒ Down; on the answer ⇒ Up.")]));
children.push(bullet([r("Transitive-verb test", { bold: true }), r(" — find the actor and the acted-upon. 'The argument undermines X' (Down) vs. 'X undermines the argument' (Up).")]));
children.push(bullet([r("Tense test", { bold: true }), r(" — past/present leans Down; future/subjunctive leans Up.")]));
children.push(bullet([r("New-info presumption", { bold: true }), r(" — Down answers repeat the stimulus's concepts; Up answers must add something.")]));

children.push(new Paragraph({ spacing: { before: 90, after: 80 }, children: [r("The four families", { bold: true, size: 21 })] }));
const legendRow = (k, gloss) => new TableRow({ children: [cell(txt(FAM[k].label, { bold: true, size: 18 }), 2200, FAM[k].fill), cell(txt(gloss, { size: 18 }), WN_TOTAL - 2200, "FFFFFF")] });
children.push(new Table({ width: { size: WN_TOTAL, type: DXA }, columnWidths: [2200, WN_TOTAL - 2200], borders: allBorders, rows: [
  legendRow("PD", "What does the text assert? — the stimulus validates the correct answer (inference, must-be-true, main point, method, parallel)."),
  legendRow("PU", "What would aid the text? — the correct answer validates the stimulus (assumption, strengthen, justify, resolve)."),
  legendRow("ND", "What does the text deny? — the stimulus rules out the correct answer (must-be-false, cannot-be-true, conflicts-with)."),
  legendRow("NU", "What would disrupt the text? — the correct answer undercuts the stimulus (weaken, challenge, cast doubt, invalidate)."),
]}));
children.push(new Paragraph({ spacing: { before: 100, after: 0 }, children: [r("A note on EXCEPT questions: ", { bold: true, italics: true, size: 18 }), r("these are hybrids. The row shows the base family of the four ordinary choices; the credited answer is the outlier that reverses it.", { italics: true, size: 18, color: "7A7A7A" })] }));
children.push(new Paragraph({ children: [new PageBreak()] }));

data.sections.forEach((s, i) => {
  children.push(heading(s.name));
  if (s.meta) children.push(subheading(s.meta));
  if (s.note) children.push(body(s.note, { after: 140 }));
  children.push(sectionTable(s));
  if (i < data.sections.length - 1) children.push(new Paragraph({ children: [new PageBreak()] }));
});
children.push(new Paragraph({ children: [new PageBreak()] }));

children.push(heading("Distribution at a glance"));
children.push(body("Counts of each family across the whole test. Positive Down typically dominates; Negative Down is usually the rarest family in Logical Reasoning.", { after: 140 }));
const sw = { name: 3200, pd: 1400, pu: 1400, nd: 1400, nu: 1400, tot: 1000 };
const swTotal = Object.values(sw).reduce((a, b) => a + b, 0);
const sumH = (t, w, al) => cell(txt(t, { bold: true, color: "FFFFFF", size: 18, align: al || AlignmentType.LEFT }), w, "2E4A62");
const sumHeader = () => new TableRow({ tableHeader: true, children: [sumH("Section", sw.name), sumH("Pos Down", sw.pd, AlignmentType.CENTER), sumH("Pos Up", sw.pu, AlignmentType.CENTER), sumH("Neg Down", sw.nd, AlignmentType.CENTER), sumH("Neg Up", sw.nu, AlignmentType.CENTER), sumH("Total", sw.tot, AlignmentType.CENTER)] });
function sumRow(name, c, total, bold, fillRow) {
  const nc = (v, w, fill) => cell(txt(v, { align: AlignmentType.CENTER, bold }), w, fill);
  return new TableRow({ children: [cell(txt(name, { bold: !!bold, size: 18 }), sw.name, fillRow || "FFFFFF"), nc(c.PD, sw.pd, FAM.PD.fill), nc(c.PU, sw.pu, FAM.PU.fill), nc(c.ND, sw.nd, FAM.ND.fill), nc(c.NU, sw.nu, FAM.NU.fill), nc(total, sw.tot, fillRow || "F2F2F2")] });
}
const sumRows = [sumHeader()];
perSection.forEach(ps => sumRows.push(sumRow(ps.name.split(" — ")[0], ps.c, ps.total)));
sumRows.push(sumRow("All sections", tally, GRAND, true, "EDEDED"));
children.push(new Table({ width: { size: swTotal, type: DXA }, columnWidths: [sw.name, sw.pd, sw.pu, sw.nd, sw.nu, sw.tot], borders: allBorders, rows: sumRows }));
children.push(new Paragraph({ spacing: { before: 160, after: 0 }, children: [r("Methodology. ", { bold: true, size: 18 }), r("Classifications are assigned from each question stem using the sign + direction rubric in the tutoring notes and applied uniformly. Credited-answer letters are the official LSAC key. Logic Games fall entirely in the Down family; EXCEPT hybrids and borderline calls are annotated in place.", { size: 18, color: "7A7A7A" })] }));

const doc = new Document({
  creator: "lsat-question-classifier skill",
  title: `${data.title || "LSAT PrepTest"} — Question-Family Answer Key`,
  styles: { default: { document: { run: { font: FONT, size: 20 } } } },
  sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } }, children }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(outPath, buf);
  console.log(`wrote ${outPath} (${buf.length} bytes)`);
  console.log(`tally ${JSON.stringify(tally)}  total ${GRAND}`);
});
