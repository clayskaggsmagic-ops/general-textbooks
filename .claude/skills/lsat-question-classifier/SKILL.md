---
name: lsat-question-classifier
description: >-
  Classify every question in an LSAT PrepTest (or any LR/RC/Logic-Games question
  set) into the four-family framework — Positive Down, Positive Up, Negative Down,
  Negative Up — from the user's tutoring notes, with a per-question explanation of
  why each stem lands in its family, then produce a formatted Word-document answer
  key. Use when the user gives an LSAT PrepTest PDF (or similar) and asks to
  categorize / classify questions by family, build a family answer key, or apply
  the positive/negative × up/down framework. Triggers: "classify these LSAT
  questions", "family answer key", "positive down / negative up", "which family is
  this question".
license: Proprietary.
---

# LSAT Question-Family Classifier

Turn an LSAT PrepTest PDF into a Word-document **answer key that labels every
question with its family** (Positive Down / Positive Up / Negative Down /
Negative Up), plus the official credited answer and — for Logical Reasoning and
Logic Games — a short explanation of *why* the stem lands in that family.

The classification rubric lives in `references/classification-framework.md`.
Read it fully before classifying — it is the whole point of this skill, and the
per-question explanations must be grounded in the tests it describes (TVA test,
transitive-verb test, tense test, new-information presumption). The user's
original tutoring notes are preserved verbatim in `references/notes-verbatim.md`.

## Workflow

### 1. Extract the test as text
Do **not** feed the raw PDF to a model — it's large and the layout is dense.
Extract a compact text layer instead:

```bash
# poppler-utils provides pdftotext / pdfinfo. If missing:
apt-get update -qq && apt-get install -y poppler-utils   # or: brew install poppler
pdftotext -layout "PrepTest.pdf" lsat.txt
```

`-layout` preserves the two-column ordering. A whole PrepTest is ~40K tokens of
text — small enough to read in one pass. **Do the classification in a single
context, not fanned out across subagents**: the framework has genuine edge cases
(assumption-vs-inference, EXCEPT hybrids, the passive-voice direction trap), and
one mind applying one rubric is far more consistent than several — which is what
matters most in a study key. Only reach for subagents if the PDF is a scan with
no text layer (needs per-page vision) or you're processing many PrepTests at once.

### 2. Read the whole test and locate the official answer key
Read `lsat.txt` end to end. The credited-answer key is almost always printed at
the **back** of a Kaplan/LSAC PrepTest (a grid like `1. C  8. B …` per section).
Capture it — the deliverable doubles as a normal answer key, and you'll use it to
verify yourself.

### 3. Classify every question from its stem
Apply `references/classification-framework.md` to each question's **stem** (the
sentence that asks the question, not the answer choices). Assign one of PD / PU /
ND / NU. See the framework file for the full stem-type → family mapping and how
to handle Reading Comp, Logic Games, and EXCEPT hybrids.

### 4. Verify before writing
- **Answer letters:** compare every letter to the printed key. Where a Logic
  Games answer is non-obvious, re-solve the game to confirm the key is right.
- **Consistency:** the same stem type must get the same family everywhere.
  EXCEPT questions are labeled by the *base family* of the four ordinary choices
  (documented in the framework file), applied uniformly.
- **Sanity check the distribution:** Positive Down should dominate; Negative Down
  is rare in LR (the notes predict this). A wildly different spread signals a
  systematic misread.

### 5. Emit the classification JSON
Write `classifications.json` in the shape documented in
`references/data-format.md`. Reading Comprehension rows normally omit the `why`
field (per the user's standing preference — RC is nearly all Positive Down and
doesn't need per-question prose); LR and Games rows include a `why` grounded in
the framework's tests. Include EXCEPT / borderline flags in the `note` field.

### 6. Build the Word document
```bash
node scripts/build_answer_key.js classifications.json "Output_Answer_Key.docx"
```
Requires the `docx` npm package (`npm install docx`). The script produces a
styled, US-Letter document: a "How this key works" explainer page, one table per
section (color-tinted family cells, official answer letters, and the Why column
where present), and a distribution-summary table. It prints the family tally so
you can confirm it sums to the question count.

### 7. Verify the output and deliver
LibreOffice (`soffice`) is the normal way to render a docx to PDF for a visual
check, but it is broken in some sandboxes. If `soffice --convert-to pdf` fails on
*any* file (even plain text), fall back to: `pandoc file.docx -o preview.html`
then screenshot the HTML with the pre-installed Chromium via Playwright. As a
minimum, validate structure without rendering:

```bash
python3 -c "import zipfile,xml.dom.minidom as M; \
M.parseString(zipfile.ZipFile('Output_Answer_Key.docx').read('word/document.xml')); \
print('XML well-formed OK')"
```

Deliver the `.docx` to the user.

## Notes & conventions
- **Reading Comp** is skipped for per-question explanations by default — the user
  asked for this. Keep RC as a plain grid unless they say otherwise.
- **Logic Games** are entirely Down-family (answers are derived from the rule set,
  never transformed by a new fact); a local "if…" clause is a temporary addition
  to the stimulus, not the answer acting on it. See the framework file.
- **Flag, don't silently decide, the borderline calls** (principle stems, "explained
  on the assumption", consistent-with hybrids) in the `note` field, and tell the
  user which ones to confirm against their tutor's specific conventions.
