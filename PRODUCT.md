# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS presentation deck (vanilla ES modules + real charting library e.g. Apache ECharts / Chart.js + KaTeX) hosted in `frontend/` and deployable directly on GitHub Pages without a backend server.

## Users

- **Primary presenter:** AI undergraduate student at Biopark presenting the final project for the *Aprendizado Não Supervisionado* (Unsupervised Learning) course in a classroom with a projector.
- **Primary audience:** Undergraduate classmates and the course professor. Classmates have heard of neurons/parameters but have never studied neural network internals or math deeply, and have zero prior background in bearing mechanics, vibration, or industrial time series.

## Product Purpose

A clean, full-screen interactive web slide deck (`←` / `→` keyboard navigation) that teaches how an unsupervised **MLP Autoencoder baseline** detects mechanical bearing faults on the NASA IMS dataset, following the **KDD (Knowledge Discovery in Databases)** workflow from raw vibration physics to actionable fault detection (`74.83 h` Remaining Useful Life).

Success means:
1. Any classmate leaves understanding *why* each KDD step exists and *how* an Autoencoder detects a fault it has never seen during training.
2. Zero unexplained jargon or acronyms appear on any slide (every technical term has a concise plain-language micro-definition visible or via clickable tooltip/card, also serving as a speaking cue for the presenter).
3. Zero source code is displayed; understanding comes from real concrete data snippets at every transformation, visually unpacked formulas, and 1 clean focused data chart per slide.

## Positioning

Unlike static PDF decks or opaque black-box ML demos, this presentation is an interactive classroom lesson grounded in real physical sensor telemetry (`984` real NASA IMS snapshots, `20.480` points/file) where students see the exact data transform step-by-step, participate in a live visual quiz (*Paradoxo do Rolamento 3*), toggle between time and frequency domains (`FFT`), click mathematical symbols to inspect real numbers, and compare original vs. Autoencoder-reconstructed features side by side.

## Operating Context

- Projected in a university classroom (Biopark) during an oral presentation with keyboard (`←` / `→`, slide overview, fullscreen).
- Also shareable online via GitHub Pages as a self-contained study guide for classmates after class.
- Must remain completely decoupled from the legacy `frontend/index.html` layout (built from scratch for slide presentation, reusing only the real project data and physical photographs).

## Capabilities and Constraints

- **18 focused KDD slides** following the approved blueprint (`roteiro_apresentacao_kdd.md`).
- **Zero code / no live coding.**
- **Zero jargon or loose acronyms:** every technical term (`PHM`, `Run-to-Failure`, `Vibração`, `Aceleração (g)`, `RPM`, `Hz`, `Snapshot`, `BPFO`, `RMS`, `Curtose`, `Crest Factor`, `FFT`, `Data Leakage`, `Z-Score`, `MLP`, `GELU`, `Espaço Latente`, `MSE`, `Threshold`, `Alarme Sustentado`, `RUL`, `Healing`, `Recall`, `ROC-AUC`) must carry a 1-line plain-language translation.
- **1 clean focused chart per slide** rendered interactively from real dataset numbers (never dumping multi-subplot PNGs).
- **4 strategic micro-interactions:**
  1. Clickable formula terms explaining each symbol with a real project value (Slides 8, 10, 11, 13).
  2. Time ↔ Frequency (FFT) domain switcher on the same real snapshot (Slide 9).
  3. Two-step live class quiz on the Bearing 3 Paradox: Raw spiky bearings → Reveal truth + Z-Score alignment (Slide 10).
  4. Snapshot switcher (`Saudável 100` ↔ `1º Alarme 532` ↔ `Falha 950`) on Original vs. Reconstructed paired bars (Slide 14).

## Evidence on Hand

- Real physical photos: `docs/img/IMS_testsetup.webp`, `docs/img/bearing.webp`.
- Real raw vibration ASCII files: `data/interim/2nd_test/2nd_test/` (`984` files, `20.480` rows × `4` channels each).
- Real extracted features CSV: `data/processed/2nd_test_features.csv` (`984 × 47`).
- Real model results & multi-seed registry: `experiments/registry.csv`, `notebooks/03_modeling.ipynb`, `notebooks/models/deepod_benchmark/tabela_comparativa.csv`, `docs/eda_findings.md`, `docs/baseline_comparison.md`.

## Product Principles

1. **Clarity over density:** one concept and one focused visual per slide — never walls of text.
2. **Physics grounds the AI:** explain physical vibration and acceleration (`g`) before introducing formulas or neural nets.
3. **Every symbol earns its place:** every formula term and technical acronym is decoded into plain Portuguese.
4. **Real data, never synthetic claims:** every chart, snippet, and metric comes directly from the executed NASA IMS Set 2 experiments.
