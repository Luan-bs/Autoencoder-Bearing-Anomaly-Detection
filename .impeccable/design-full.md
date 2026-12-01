---
name: "NASA IMS Bearings — Prancha de Engenharia & Laboratório"
description: "High-contrast daylight engineering specification plates for classroom projection of unsupervised bearing anomaly detection."
colors:
  prussian-ink: "#0F2942"
  signal-vermilion: "#B52F20"
  vermilion-wash: "#FCECE9"
  calibrated-teal: "#0B6E64"
  teal-wash: "#E3F4F1"
  healing-amber: "#995405"
  amber-wash: "#FDF3E3"
  latent-indigo: "#33429E"
  indigo-wash: "#ECEFFA"
  drafting-vellum: "#F3F5F7"
  recessed-blueprint: "#E8EEF4"
  lab-plate-white: "#FFFFFF"
  slate-ink: "#27425D"
  graphite-muted: "#486581"
  rail-deep-border: "#091B2D"
  rail-mist: "#9FB7CE"
  hairline-rule: "#CFD9E3"
  structural-rule: "#B4C3D2"
typography:
  display:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "clamp(2.15rem, 3.3vw, 3.15rem)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "1.42rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0em"
  title:
    fontFamily: "Atkinson Hyperlegible, sans-serif"
    fontSize: "clamp(1rem, 1.25vw, 1.18rem)"
    fontWeight: 400
    lineHeight: 1.56
    letterSpacing: "0em"
  body:
    fontFamily: "Atkinson Hyperlegible, sans-serif"
    fontSize: "0.98rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.03em"
  metric:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0em"
rounded:
  none: "0px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "20px"
  xl: "28px"
  2xl: "40px"
components:
  rail-stage:
    backgroundColor: "{colors.prussian-ink}"
    textColor: "{colors.rail-mist}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "56px"
  rail-stage-active:
    backgroundColor: "{colors.signal-vermilion}"
    textColor: "{colors.lab-plate-white}"
  control-button:
    backgroundColor: "{colors.drafting-vellum}"
    textColor: "{colors.prussian-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 12px"
  control-button-active:
    backgroundColor: "{colors.prussian-ink}"
    textColor: "{colors.lab-plate-white}"
  control-button-teal:
    backgroundColor: "{colors.calibrated-teal}"
    textColor: "{colors.lab-plate-white}"
  control-button-alert:
    backgroundColor: "{colors.signal-vermilion}"
    textColor: "{colors.lab-plate-white}"
  nav-button:
    backgroundColor: "{colors.lab-plate-white}"
    textColor: "{colors.prussian-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "5px 12px"
  nav-button-hover:
    backgroundColor: "{colors.prussian-ink}"
    textColor: "{colors.lab-plate-white}"
  glossary-chip:
    backgroundColor: "{colors.lab-plate-white}"
    textColor: "{colors.prussian-ink}"
    rounded: "{rounded.none}"
    padding: "6px 11px"
  glossary-chip-active:
    backgroundColor: "{colors.prussian-ink}"
    textColor: "{colors.lab-plate-white}"
  formula-term:
    backgroundColor: "{colors.recessed-blueprint}"
    textColor: "{colors.prussian-ink}"
    rounded: "{rounded.none}"
    padding: "5px 10px"
  formula-term-active:
    backgroundColor: "{colors.prussian-ink}"
    textColor: "{colors.lab-plate-white}"
  tag-teal:
    backgroundColor: "{colors.teal-wash}"
    textColor: "{colors.calibrated-teal}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "3px 9px"
  tag-vermilion:
    backgroundColor: "{colors.vermilion-wash}"
    textColor: "{colors.signal-vermilion}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "3px 9px"
  lab-plate:
    backgroundColor: "{colors.lab-plate-white}"
    textColor: "{colors.prussian-ink}"
    rounded: "{rounded.none}"
    padding: "24px 28px"
---

# Design System: NASA IMS Bearings — Prancha de Engenharia & Laboratório

## Overview

**Creative North Star: "Prancha de Engenharia & Laboratório"**

This visual system treats every screen as a daylight engineering specification plate engineered for bright university classroom projection and calm post-lecture reading. Drawing from technical drafting tables, laboratory instrument readouts, and architectural specimen sheets, it pairs crisp Prussian-ink typography on cool drafting vellum with framed white laboratory plates that isolate a single real-data chart or physical photograph per view.

The system deliberately rejects dark-mode neon AI dashboards, ambient glow effects, and rounded PowerPoint card templates. High daylight luminance, zero border-radius geometry, and disciplined 1px structural hairline rules keep the visual hierarchy immediately legible from the back row of a lecture hall while maintaining quiet academic authority. Motion is restrained and mechanical: slide transitions reveal via a crisp horizontal clip-path wipe (`inset(0 0 0 3%)` to `inset(0 0 0 0)`, opacity `0.35` to `1`) over 340ms using an exponential ease-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`), and respect `prefers-reduced-motion`.

**Key Characteristics:**
- Daylight-first projection contrast built on cool drafting vellum and pure white bordered specimen plates.
- Strictly rectilinear geometry (0px corner radius everywhere) partitioned by 1px hairline rules and zero drop shadows.
- Fixed Prussian-ink top sequence rail anchoring orientation across the five KDD stages at all times.
- Semantic instrument color coding where vermilion signals anomalies, teal signals healthy baselines, amber signals mechanical Healing or shutdown warnings, and indigo signals mathematical/neural constructs.
- Three-family typographic discipline separating condensed display headers, hyperlegible body prose, and tabular monospace telemetry.

## Colors

The palette pairs a cool technical-paper neutral foundation with four strictly semantic laboratory signal inks darkened for classroom projection legibility.

### Primary
- **Prussian Ink** (`#0F2942`): Primary structural ink for display headings, top sequence rail ground, active neutral controls, data snippet title bars, and text selection fills.
- **Signal Vermilion** (`#B52F20`): High-contrast anomaly and alarm signal used for the active KDD stage segment, fault/alarm tags, alert toggle states, keyboard focus rings, and current overview tile borders.
- **Vermilion Wash** (`#FCECE9`): Subtle rose-tinted paper wash used behind vermilion status tags, critical table rows, and the active slide tile in the overview drawer.

### Secondary
- **Calibrated Teal** (`#0B6E64`): Healthy baseline signal used for normal-regime highlights, glossary term labels, valid metric readouts, and active baseline/FFT/Z-Score toggle buttons.
- **Teal Wash** (`#E3F4F1`): Quiet mint-tinted fill used for highlighted baseline table rows, revealed quiz banners, and teal status tags.

### Tertiary
- **Healing Amber** (`#995405`): Mechanical transition and warning signal reserved for the bearing Healing window, motor-off shutdown callouts, bias terms, and live classroom quiz banners before reveal.
- **Amber Wash** (`#FDF3E3`): Warm parchment fill behind unrevealed quiz banners and amber status tags.
- **Latent Indigo** (`#33429E`): Analytical accent reserved for validation partitions, GELU activation diagrams, and neural bottleneck badges.
- **Indigo Wash** (`#ECEFFA`): Pale indigo fill backing indigo tags and activation boxes.

### Neutral
- **Drafting Vellum** (`#F3F5F7`): Primary page ground for the left conceptual column and primary light text inside the Prussian-ink top rail.
- **Recessed Blueprint** (`#E8EEF4`): Slightly deeper cool-gray tray used behind the right-hand visual column, bottom navigation footer, table headers, and resting interactive formula terms.
- **Lab Plate White** (`#FFFFFF`): Pure white working surface for framed Lab Plates, specification tables, data excerpts, glossary chips, overview tiles, and footer navigation buttons.
- **Slate Ink** (`#27425D`): Secondary body ink for lead paragraphs, bullet copy, formula readouts, and glossary definitions.
- **Graphite Muted** (`#486581`): Quiet technical ink for plate captions, table column headers, KPI sub-labels, formula hints, and footer metadata.
- **Rail Deep Border** (`#091B2D`): 2px bottom structural seam anchoring the top sequence rail against the slide viewport.
- **Rail Mist** (`#9FB7CE`): Low-glare cool blue-gray for unvisited KDD stage buttons inside the dark top rail.
- **Hairline Rule** (`#CFD9E3`): Delicate 1px internal partition line separating bilateral columns, table rows, plate header/caption seams, and grid cells.
- **Structural Rule** (`#B4C3D2`): Stronger 1px outer frame line bounding Lab Plates, tables, buttons, chips, formula containers, and scrollbar thumbs.

### Named Rules
**The Semantic Signal Rule.** Accent colors never decorate; Signal Vermilion denotes faults, alarms, or active orientation, Calibrated Teal denotes healthy baselines, Healing Amber denotes physical transition/shutdown warnings, and Latent Indigo denotes neural/validation mechanics.

**The Projection Luminance Rule.** Every daylight text-on-surface and ink-on-wash pairing stays dark and high-contrast enough to survive washed-out classroom projectors without relying on dark-mode backgrounds.

## Typography

**Display Font:** Barlow Condensed (fallback: `sans-serif`)
**Body Font:** Atkinson Hyperlegible (fallback: `sans-serif`)
**Label/Mono Font:** JetBrains Mono (fallback: `monospace`)

**Character:** Compact, authoritative condensed headings maximize horizontal economy on widescreen projection, while Atkinson Hyperlegible—designed specifically for unambiguous letterform recognition—keeps classroom explanations effortless to read from a distance, and tabular JetBrains Mono locks every measurement, formula, and slide counter to strict vertical alignment.

### Hierarchy
- **Display** (Bold 700, `clamp(2.15rem, 3.3vw, 3.15rem)`, line-height `1.04`, tracking `-0.015em`): Slide main headings (`text-wrap: balance`), anchoring the top of the theory column and full-plate views.
- **Headline** (Bold 700, `1.42rem`–`1.65rem`, line-height `1.1`): Lab Plate figure titles (`1.42rem`), KDD roadmap stage titles (`1.65rem`), takeaway cell headings (`1.6rem`), and overview modal heading (`2rem`).
- **Title** (Regular 400, `clamp(1rem, 1.25vw, 1.18rem)`, line-height `1.56`): Plain-language slide lead paragraphs, constrained to `58ch` max measure for comfortable scanning.
- **Body** (Regular 400, `0.98rem`, line-height `1.5`): Bullet lists, takeaway explanations, formula readouts (`0.92rem`), and glossary definitions (`0.88rem`).
- **Label** (Bold 700 / Medium 500, `12px`, line-height `1.4`, tracking `0.02em`–`0.04em`): Top KDD rail buttons, uppercase table headers, status tags, plate controls, captions, formula hints, and footer navigation buttons.
- **Metric** (Bold 700, `1.2rem`, line-height `1.2`): KPI numeric callouts and interactive formula equation expressions (`1.05rem`), always rendered with `font-variant-numeric: tabular-nums`.

### Named Rules
**The Tabular Telemetry Rule.** All numerical readouts, timestamps, indices, units (`g`, `Hz`, `σ`, `h`), and inline code/variable symbols render in JetBrains Mono with `tabular-nums` enabled globally so digits never jitter during interactive switching.

**The Zero-Jargon Readability Rule.** Prose stays in Atkinson Hyperlegible at generous line-height (`1.5`–`1.56`) and capped measure (`58ch`) so explanatory copy remains scannable during live oral delivery.

## Layout

The application shell is a locked full-viewport three-row CSS grid (`100vw × 100vh`) consisting of a fixed `56px` top KDD sequence rail, a flexible `1fr` slide stage, and a fixed `48px` bottom navigation footer.

Inside the stage, standard slides use a bilateral asymmetric two-column grid (`minmax(420px, 0.96fr) 1.14fr`): the left column sits on Drafting Vellum (`36px 46px 28px` padding, separated by a 1px right hairline rule) to house conceptual explanation and the bottom-pinned glossary bar, while the right column sits on Recessed Blueprint (`28px 40px` padding) to frame a single white Lab Plate (`max-height: 760px`). Full-plate summary slides (the 5-column KDD roadmap and 2×2 synthesis grid) switch to a single centered column capped at `1480px` (`36px 56px 28px` padding).

Responsive adaptation follows two observed breakpoints:
- **Tablet & Narrow Desktop (`≤1080px`):** The bilateral split collapses to a single scrollable vertical stack; the KDD rail tightens its side columns (`170px` brand / `84px` counter, `11px` stage labels), the Lab Plate releases its height cap (`chart-mount` fixed at `320px` min-height), and multi-column roadmap/takeaway grids stack into single columns.
- **Mobile Compact (`≤680px`):** Intermediate KDD stage segments hide to leave a 2-column brand + slide counter header; KPI strips collapse from 4 columns to `2 × 2`; specification tables enable horizontal scroll; footer metadata and fullscreen triggers hide so primary navigation buttons fill the footer width.

### Named Rules
**The Bilateral Stage Rule.** Keep conceptual explanation strictly on the Drafting Vellum left column and quantitative proof strictly inside one framed Lab Plate on the Recessed Blueprint right column—never mix charts into the prose column or stack competing charts side by side.

## Elevation & Depth

This system is completely flat at rest and uses zero drop shadows (`box-shadow` is never used anywhere in the system). Depth and spatial hierarchy are constructed purely through **tonal stepping** and **1px structural hairlines**:

1. **Recessed Tray** (`#E8EEF4`): The recessed right stage and bottom footer sit visually beneath the main working surfaces.
2. **Working Ground** (`#F3F5F7`): The left theory column sits slightly lighter than the recessed visual tray.
3. **Specimen Plate** (`#FFFFFF` + `1px solid #B4C3D2`): Pure white Lab Plates, tables, data excerpts, and glossary chips lift forward crisply against the cool gray grounds solely through luminance contrast and hairline framing.
4. **Modal Scrim** (`rgba(15, 41, 66, 0.92)`): The full-stage slide overview drawer overlays the viewport between the top rail (`56px`) and footer (`48px`) with a high-opacity Prussian-ink scrim; overview tiles respond to hover with a crisp `2px` upward translate and Signal Vermilion border shift rather than a shadow.

### Named Rules
**The Flat-Plate Rule.** Never apply box shadows, blurs, or glassmorphism to plates, tables, or controls; establish separation exclusively through surface luminance steps (`#E8EEF4` → `#F3F5F7` → `#FFFFFF`) and 1px hairline borders.

## Shapes

Every container, button, tag, chip, table, formula term, and modal tile enforces strict **0px rectilinear corners**. No rounded pills, soft cards, or circular avatar frames appear in the UI chrome.

Structural framing uses two border weights:
- **Internal Hairlines (`1px solid #CFD9E3`):** Divide table rows, plate headers and captions, KPI cells, roadmap columns, and the bilateral split seam.
- **Outer Structural Frames (`1px solid #B4C3D2`):** Enclose Lab Plates, tables, raw data snippets, formula inspectors, chips, and buttons.
- **Active & Focus Strokes (`2px solid`):** Used exclusively for the top rail's bottom anchor (`#091B2D`), the active overview slide tile (`#B52F20`), and keyboard `:focus-visible` outlines (`2px solid #B52F20`, `2px` offset).

List bullets echo this drafting geometry with crisp `8px × 8px` solid square markers tinted by semantic role (`#0F2942`, `#0B6E64`, `#B52F20`, `#995405`, `#33429E`).

## Components

Components feel crisp, mechanical, and instrument-grade—more like calibrated panel switches and specimen mounts than consumer web widgets.

### Buttons
- **Shape:** Sharp rectangular edges (`0px` radius) with `1px solid` structural borders (`#B4C3D2`).
- **Plate Controls:** Drafting Vellum ground (`#F3F5F7`), Prussian Ink monospace text (`12px`, bold), `6px 12px` padding. Hover darkens the border to Prussian Ink; active states invert to solid Prussian Ink (`#0F2942`), Calibrated Teal (`#0B6E64`), or Signal Vermilion (`#B52F20`) with pure white text.
- **Footer Navigation Buttons:** Pure white ground (`#FFFFFF`), Prussian Ink monospace text (`12px`, bold), `5px 12px` padding, inline `14px` stroke SVG icon (`6px` gap). Hover inverts to Prussian Ink fill with white text; disabled state drops to `0.4` opacity with `not-allowed` cursor.
- **Focus:** `2px solid #B52F20` outline with `2px` offset on `:focus-visible`.

### Chips & Tags
- **Semantic Status Tags:** Flat rectangular blocks (`0px` radius, no border, `3px 9px` padding, `12px` bold JetBrains Mono) pairing each wash tint with its darkened ink (`teal-wash`/`calibrated-teal`, `vermilion-wash`/`signal-vermilion`, `amber-wash`/`healing-amber`, `indigo-wash`/`latent-indigo`, or `recessed-blueprint`/`prussian-ink`).
- **Glossary Chips:** Interactive pure white buttons (`#FFFFFF`, `1px solid #B4C3D2`, `6px 11px` padding, `13px` Atkinson Hyperlegible) prefixed with a bold `12px` Calibrated Teal monospace term. Hover shifts ground to Recessed Blueprint with a Prussian Ink border; active state inverts to Prussian Ink fill with white copy and `#E3F4F1` term accent.

### Cards / Lab Plates
- **Corner Style:** Strictly square (`0px` radius).
- **Background:** Pure white (`#FFFFFF`) seated inside the Recessed Blueprint (`#E8EEF4`) stage.
- **Shadow Strategy:** None (flat tonal contrast per the Flat-Plate Rule).
- **Border:** `1px solid #B4C3D2` perimeter; `1px solid #CFD9E3` horizontal hairlines separating the top plate header (`12px` bottom padding, single-baseline non-wrapping row on desktop with non-shrinking tags/controls, wrapping below `1080px`) and bottom monospace caption bar (`10px` top padding).
- **Internal Padding:** `24px 28px` on desktop (`18px 16px` below `1080px`).

### Tables, KPI Strips & Data Snippets
- **Specification Tables:** Full-width collapsed-border tables on pure white (`1px solid #B4C3D2` outer frame, `1px solid #CFD9E3` row seams, `10px 13px` cell padding), Recessed Blueprint uppercase monospace headers (`12px`), and optional Teal Wash or Vermilion Wash row highlights.
- **KPI Strip:** Edge-to-edge 4-column (or 3-column) hairline grid (`1px solid #B4C3D2` frame, `1px solid #CFD9E3` vertical dividers, `12px 14px` padding) pairing `1.2rem` bold monospace figures with `0.78rem` muted labels.
- **Data Excerpt Block:** Framed white specimen box (`1px solid #B4C3D2`) crowned by a solid Prussian Ink monospace title bar (`7px 12px` padding, white text) over a `13px` monospace `<pre>` sample.

### Navigation
- **Top KDD Sequence Rail:** Fixed `56px` Prussian Ink bar (`2px solid #091B2D` bottom border) divided by subtle translucent white hairlines (`rgba(255,255,255,0.1)`) into an SVG-marked brand lockup (`230px`), six equal clickable KDD stage segments, and a right-aligned tabular slide counter (`01 / 18`). Visited stages brighten to `#D7E5F2`; the active stage fills solid Signal Vermilion (`#B52F20`).
- **Bottom Footer & Overview Drawer:** Fixed `48px` Recessed Blueprint bar (`1px solid #CFD9E3` top border) pairing course metadata on the left with Overview, Fullscreen, Previous, and Next buttons on the right. Triggering Overview opens the `rgba(15, 41, 66, 0.92)` full-stage grid of clickable white slide tiles.

### Interactive Formula Inspector (Signature Component)
A framed white specification box (`1px solid #B4C3D2`, `14px 16px` padding) containing a `12px` muted monospace prompt with an inline `14px` info SVG icon, a wrapped row of clickable rectangular formula term buttons (`#E8EEF4` ground, `1px solid #B4C3D2`, `5px 10px` padding, bold monospace) interspersed with muted mathematical operators, and a hairline-separated plain-language readout (`min-height: 44px`). Clicking a term activates its semantic fill (Prussian Ink, Teal, Vermilion, Indigo, or Amber) and updates the live numerical explanation below.

### Zero-Jargon Glossary Bar (Signature Component)
Pinned to the bottom of the theory column (`margin-top: auto`, separated by a `1px solid #B4C3D2` top rule and `14px` top padding). Pairs a wrapping strip of clickable Glossary Chips with a hairline-framed white definition box (`9px 12px` padding, `0.88rem` Slate Ink text) so every acronym or physical term on screen has an immediate plain-Portuguese translation.

## Do's and Don'ts

### Do:
- **Do** preserve `0px` corners and `1px` hairline structural rules (`#CFD9E3` internal, `#B4C3D2` perimeter) across every plate, button, chip, and table.
- **Do** isolate one focused real-data chart or physical photograph per right-hand Lab Plate (`#FFFFFF`) against the Recessed Blueprint (`#E8EEF4`) tray.
- **Do** reserve Signal Vermilion (`#B52F20`), Calibrated Teal (`#0B6E64`), Healing Amber (`#995405`), and Latent Indigo (`#33429E`) strictly for their assigned physical and analytical meanings.
- **Do** keep every numerical measurement, unit, index, and counter in JetBrains Mono with `tabular-nums`, and keep explanatory prose in Atkinson Hyperlegible capped around `58ch`.
- **Do** keep focus states unmistakable on bright projectors using the `2px solid #B52F20` outline with `2px` offset.

### Don't:
- **Don't** introduce drop shadows, ambient glows, gradients, or rounded pill radii (`border-radius > 0`) onto plates, controls, or badges.
- **Don't** switch the slide stage to a dark-mode dashboard canvas; dark Prussian Ink (`#0F2942`) belongs exclusively to the top sequence rail, snippet title bars, active inverted controls, and the overview modal scrim.
- **Don't** place multiple competing charts on the same slide or embed charts inside the left theory column.
- **Don't** display raw source code blocks or unexplained technical acronyms without pairing them with the Zero-Jargon Glossary Bar or Interactive Formula Inspector.
- **Don't** introduce decorative uppercase eyebrows/kickers above slide headings; the top KDD sequence rail already carries stage orientation.
