# Six Sigma Green Belt Toolkit

Interactive, browser-based tools for every phase of a DMAIC project, plus CSSC Green Belt exam prep.
Static HTML, CSS and JavaScript only: no build step, no server, no dependencies. Works offline once opened.

## What is inside

| Phase | Tool | File |
|---|---|---|
| Define | Project Charter | `tools/charter.html` |
| Define | Project Selection Matrix | `tools/project-selection.html` |
| Define | SIPOC Builder | `tools/sipoc.html` |
| Define | VOC to CTQ Translator | `tools/voc-ctq.html` |
| Measure | Sigma / DPMO / RTY Calculator | `tools/sigma-calculator.html` |
| Measure | Sample Size & Data Collection Plan | `tools/sampling.html` |
| Measure | Gage R&R (MSA) | `tools/msa.html` |
| Measure | Data Explorer | `tools/data-explorer.html` |
| Measure | Process Capability | `tools/capability.html` |
| Measure | Lean Calculators | `tools/lean-calculators.html` |
| Analyze | Pareto Chart | `tools/pareto.html` |
| Analyze | Fishbone + 5 Whys | `tools/root-cause.html` |
| Analyze | Hypothesis Tests | `tools/hypothesis.html` |
| Analyze | Correlation & Regression | `tools/regression.html` |
| Analyze | FMEA | `tools/fmea.html` |
| Improve | DOE (2-level factorial) | `tools/doe.html` |
| Improve | Solution Selection Matrix | `tools/solution-matrix.html` |
| Control | Control Charts | `tools/control-charts.html` |
| Control | Control Plan | `tools/control-plan.html` |
| Reference | DMAIC Tollgate Checklists | `tools/dmaic-gates.html` |
| Exam prep | Practice questions, mock exam, flashcards, formula sheet | `exam/` |

Every tool page has: when to use it, a 30-second how-to, a **Load example** button (machining examples), live results with plain-English interpretation, and **Print / Save PDF**. Entries are saved in the browser (localStorage) only; nothing is uploaded.

## Publish on GitHub Pages

1. Create a public repository, for example `Six_Sigma_Green_Belt_Toolkit`, and upload the contents of this folder (keep `index.html` at the repo root and keep the `.nojekyll` file).
2. Repository **Settings > Pages**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`. Save.
3. After a minute the site is live at `https://<your-github-username>.github.io/<repo-name>/`.

## Link from your Netlify portfolio

Open `netlify-portfolio-snippet.html`, change the one line `const BASE = ...` to your live GitHub Pages address, and paste the block into your Netlify page (or link to `BASE + "index.html"` from a single button). Each tool also has its own stable URL (`BASE + "tools/<name>.html"`), so you can deep-link from individual portfolio cards.

## Using it on a project

Start at `index.html`. Follow Define, Measure, Analyze, Improve, Control, and use **DMAIC Tollgate Checklists** at the end of each phase. Use the **I need to...** finder if you know the task but not the tool.

## Notes and limits

- Statistics (t, F, chi-square, normal, Anderson-Darling, regression, ANOVA, Gage R&R by average and range, control-chart constants) are implemented in `assets/lib.js` and checked against standard values, but for regulated or customer-audited work confirm results with your statistics package.
- Gage R&R uses the average-and-range method (not ANOVA). Sigma level uses the conventional 1.5 shift.
- Exam question bank is original practice material, not actual CSSC questions. Check the CSSC body of knowledge and exam rules on the council's website.
- Examples use generic machining data; no company data is included.
