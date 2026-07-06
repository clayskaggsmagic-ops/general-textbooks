# classifications.json format

The generator (`scripts/build_answer_key.js`) is data-driven: you produce this
JSON during the session, then the script renders the Word document from it. This
keeps the reusable generator separate from the per-test classifications.

```jsonc
{
  "title": "LSAT PrepTest 2 (October 1991)",   // shown on the cover
  "sections": [
    {
      "name": "Section I — Reading Comprehension",
      "meta": "28 questions · 35 minutes",
      "note": "One- or two-sentence orientation for this section.",
      "explain": false,   // false → plain grid (no Why column); true → wide Why column
      "rows": [
        // Plain rows (explain:false). `note` is optional (used for EXCEPT flags):
        { "q": 1, "type": "Detail / role of an example", "family": "PD", "ans": "C" },
        { "q": 7, "type": "Inference EXCEPT", "family": "PD", "ans": "E",
          "note": "EXCEPT — base family is inference; credited answer is the one the passage does NOT address" }
      ]
    },
    {
      "name": "Section II — Logical Reasoning",
      "meta": "24 questions · 35 minutes",
      "note": "…",
      "explain": true,    // wide Why column
      "rows": [
        // Explained rows (explain:true). `why` is required; `note` optional:
        { "q": 3, "type": "Necessary assumption (depends on)", "family": "PU", "ans": "E",
          "why": "'The conclusion DEPENDS ON the assumption that' — the assumption, taken as trustworthy, keeps the stimulus's conclusion standing. Answer does the work on the argument, supportively: Positive Up." },
        { "q": 2, "type": "Interpretation of a speaker's assumption", "family": "PD", "ans": "E",
          "why": "…", "note": "Borderline — confirm your tutor's convention" }
      ]
    }
  ]
}
```

## Field reference

| Field | Where | Required | Notes |
|---|---|---|---|
| `title` | top level | yes | Document cover title. |
| `sections[]` | top level | yes | One object per test section, in order. |
| `name` | section | yes | e.g. "Section II — Logical Reasoning". |
| `meta` | section | no | e.g. "24 questions · 35 minutes". |
| `note` | section | no | Orientation sentence under the heading. |
| `explain` | section | yes | `true` renders the wide "Why this family" column; `false` renders a plain grid. |
| `q` | row | yes | Question number (integer). |
| `type` | row | yes | Short stem-signal label. |
| `family` | row | yes | One of `PD`, `PU`, `ND`, `NU`. |
| `ans` | row | yes | Official credited letter (`A`–`E`), from the printed key. |
| `why` | row | when `explain:true` | Explanation grounded in the framework's tests. |
| `note` | row | no | EXCEPT / borderline flag, shown in the Notes column (plain grid) or below the `why` (wide). |

The script validates that every `family` is one of the four keys and prints the
tally so you can confirm it sums to the total question count.
