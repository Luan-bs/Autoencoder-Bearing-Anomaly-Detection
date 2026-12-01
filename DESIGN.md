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

<!-- impeccable:design-map -->
Name: NASA IMS Bearings — Prancha de Engenharia & Laboratório
Colors: primary: prussian-ink #0F2942; secondary: calibrated-teal #0B6E64; tertiary: healing-amber #995405; neutral: drafting-vellum #F3F5F7; primary: signal-vermilion #B52F20 (+13 more in the sidecar)
Fonts: Barlow Condensed (display, headline); Atkinson Hyperlegible (title, body); JetBrains Mono (label, metric)
Spacing: xs 6px, sm 8px, md 12px, lg 20px, xl 28px, 2xl 40px
Radius: none 0px
North Star: "Prancha de Engenharia & Laboratório"
Rules:
- The Semantic Signal Rule. Accent colors never decorate; Signal Vermilion denotes faults, alarms, or active orientation, Calibrated Teal denotes healthy baselines, Healing Amber denotes physical transition/shutdown warnings, and Latent Indigo denotes neural/validation mechanics.
- The Projection Luminance Rule. Every daylight text-on-surface and ink-on-wash pairing stays dark and high-contrast enough to survive washed-out classroom projectors without relying on dark-mode backgrounds.
- The Tabular Telemetry Rule. All numerical readouts, timestamps, indices, units (`g`, `Hz`, `σ`, `h`), and inline code/variable symbols render in JetBrains Mono with `tabular-nums` enabled globally so digits never jitter during interactive switching.
- The Zero-Jargon Readability Rule. Prose stays in Atkinson Hyperlegible at generous line-height (`1.5`–`1.56`) and capped measure (`58ch`) so explanatory copy remains scannable during live oral delivery.
- (+2 more)
Don't:
- Don't introduce drop shadows, ambient glows, gradients, or rounded pill radii (`border-radius > 0`) onto plates, controls, or badges.
- Don't switch the slide stage to a dark-mode dashboard canvas; dark Prussian Ink (`#0F2942`) belongs exclusively to the top sequence rail, snippet title bars, active inverted controls, and the overview modal scrim.
- Don't place multiple competing charts on the same slide or embed charts inside the left theory column.
- Don't display raw source code blocks or unexplained technical acronyms without pairing them with the Zero-Jargon Glossary Bar or Interactive Formula Inspector.
- Don't introduce decorative uppercase eyebrows/kickers above slide headings; the top KDD sequence rail already carries stage orientation.
Full: .impeccable/design-full.md (read a section when you need its detail)
