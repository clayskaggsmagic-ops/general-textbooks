# The Four-Family Classification Framework

Every question is sorted on **two axes read straight from the question stem** —
its **sign** and its **direction** — which combine into one of four families.
Classify the *stem* (the sentence that poses the question), never the answer
choices.

> Source: the user's tutoring notes, preserved verbatim in `notes-verbatim.md`.
> This file is the operational distillation used to classify and to write the
> per-question explanations.

## Axis 1 — Sign

| Sign | Meaning | Shibboleths |
|---|---|---|
| **Positive** | The correct answer and the stimulus **go together** — same type, they support / match / agree. | support, infer, must be true, agree, explain, strengthen, assumption, parallel |
| **Negative** | They **go against** each other. | weaken, challenge, contradict, disprove, conflict, must be false, cannot be true |

English has a pro-positive bias — most questions are positive **absent a clear
negative shibboleth**. Negative-family questions are the minority.

## Axis 2 — Direction

| Direction | Who does the work | Cues |
|---|---|---|
| **Down** | The **stimulus** acts on the answer. Start from the trustworthy stimulus and **derive / identify** (or rule out) the answer. **No fundamentally new information** in the answer. | "the statements above, if true, support which…"; infer, must be true, main point, method, parallel; past/present tense |
| **Up** | The **answer** acts on the stimulus. The answer ("if true") **transforms** it — strengthens, weakens, or supplies a needed assumption — and **must bring new information**. | "which of the following, if true, strengthens/weakens…"; assumption, justify, resolve, evaluate; future/subjunctive |

## The four families

| Family | Question in one line | Typical stem types |
|---|---|---|
| **Positive Down (PD)** | *What does the text assert?* Stimulus validates the answer. | inference, must-be-true, main point, primary purpose, author's view, method/technique, role of a detail, parallel reasoning, parallel flaw, identify-the-flaw, point-at-issue, "consistent with" |
| **Positive Up (PU)** | *What would aid the text?* Answer validates the stimulus. | necessary assumption, sufficient assumption / justify, strengthen, resolve/explain a discrepancy, principle the argument relies on |
| **Negative Down (ND)** | *What does the text deny?* Stimulus rules out the answer. | must-be-false, cannot-be-true, "can be false" (not forced true), "conflicts with the passage" |
| **Negative Up (NU)** | *What would disrupt the text?* Answer undercuts the stimulus. | weaken, challenge, cast doubt on, invalidate |

## The four tests (use these to decide, and to write the "why")

1. **TVA test (True/Valid/Accepted).** Where does "if true / if valid / if
   accepted" sit? On the **stimulus** ⇒ **Down**. On the **answer choice** ⇒ **Up**.
   - "The statements above, if true, support which…" → Down.
   - "Which of the following, if true, supports the argument above" → Up.
2. **Transitive-verb test.** Find the actor and the acted-upon in the stem's main
   verb. LSAC loves the passive-voice reversal.
   - "The author's argument **undermines** which of the following" → stimulus acts → **Negative Down**.
   - "Which of the following **undermines** the author's argument" → answer acts → **Negative Up**.
   - "The author's argument **is undermined by**…" → answer acts → **Negative Up**.
3. **Tense test.** Past/present ("what the author *does*", "what *was* doing")
   leans **Down** — no transformation. Future/subjunctive ("what *would* happen",
   "what *would* strengthen") leans **Up** — transformative.
4. **New-information presumption.** **Down** answers repeat the stimulus's concepts
   (copy-paste in different words); a Down answer that smuggles in a new concept is
   suspect. **Up** answers *must* add new information; an Up answer that merely
   restates the stimulus is suspect.

Also useful — **trustworthiness**: in **Down** the stimulus is trustworthy and the
answer choices are testworthy (unknown until proven); in **Up** the answer is
taken as true and *any part of the stimulus* is fair game for transformation.

## Direction trap to watch (the single most common error)

The verb "support" flips family depending on the subject:
- "The statements above **provide the most support for** which conclusion" →
  stimulus is the support-giver → **Positive Down** (inference).
- "Which one of the following, **if true, would support** the argument" →
  answer is the support-giver → **Positive Up** (strengthen).

Always identify which side is the actor before labeling.

## Reading Comprehension

Nearly always **Positive Down** — the passage is trustworthy and the answer is
derived from it (detail, inference, author's view, primary purpose, structure,
role-of-a-detail). Watch only for negative EXCEPT stems (below). By the user's
standing preference, RC gets **no per-question explanation** — keep it a plain grid.

## Logic Games (Analytical Reasoning)

**Entirely Down-family.** Every answer is derived from the rule set (the
stimulus); the answer choices are candidate facts tested against the rules, never
transforming them. A local **"if …"** clause is a *temporary addition to the
stimulus*, not the answer acting on the stimulus — so it never makes a question
"Up." Map:
- must be true / could be true / can be true / determinations (who, how many,
  earliest day, greatest number, complete-and-accurate list, "must be male") → **Positive Down**
- cannot be true / must be false / can be false (i.e., *not* forced true) → **Negative Down**

The framework is tuned to Logical Reasoning first (the notes say so); forcing
Games into Down is deliberate. Flag this in the output so the user can reconcile
with their tutor if the tutor treats Games differently.

## EXCEPT questions (hybrids)

An EXCEPT stem is two questions in one. **Label the row by the base family of the
four ordinary choices; the credited answer is the outlier that reverses it.**
Apply this uniformly:
- "Each of the following, if true, **strengthens** the argument EXCEPT" → base is
  strengthen → **Positive Up**; the answer is the one choice that fails to strengthen.
- "The passage **suggests** each of the following EXCEPT" / "provides information to
  answer all EXCEPT" → base is inference → **Positive Down**; the answer is the one
  the passage does not support. (Do **not** call this Negative Down — the passage
  merely fails to assert it; "fails to assert" ≠ "denies".)
- "The author **does** each of the following EXCEPT" → base is method/describe →
  **Positive Down**; the answer is the technique not used.

Note the EXCEPT handling in the row's `note` field.

## Borderline calls — flag, don't silently decide

Some stems are genuinely arguable under this framework. Assign your best call but
**flag them in the `note` field** and tell the user to confirm against their
tutor's convention. Known recurring ones:
- **Principle the argument relies on** ("tacitly appeals to which principle"):
  treated as **Positive Up** here — "X appeals to Y" makes the principle the
  support the argument leans on (an assumption-of-principle). A tutor who reads it
  as "identify the principle already present" would call it Down.
- **"Explained on the assumption that [speaker] has interpreted…"**: Up-sounding
  ("assumption") but Down by the tense/new-info tests — you identify the reading
  the speaker already gave. Treated as **Positive Down**.
- **"Consistent with claim A but not claim B"**: a **sign hybrid** (positive toward
  A, negative toward B), direction Down either way. File under the dominant
  positive/derive task (**Positive Down**).
