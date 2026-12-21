---
title: Inclining Experiment
year: 2026
order: 30
world: editor
description: Transverse stability of a box catamaran model by the inclining method, with solid ballast and with free surface.
editor:
  window: The Inclining Experiment
  pdf: projects/inclining-experiment-report.pdf
  pages:
    dir: inclining
    count: 21
    width: 902
    height: 1275
  mark: 88%
  outline:
    - { title: Abstract and introduction, page: 3 }
    - { title: 1  The experiment and procedure, page: 3 }
    - { title: 2  Theory and method, page: 4 }
    - { title: 3  Discussion of the results, page: 8 }
    - { title: 4  Conclusions and recommendations, page: 10 }
    - { title: A1  Hydrostatics, page: 11 }
    - { title: A2  Part A inclining sheet, page: 11 }
    - { title: A3  Part B inclining sheet, page: 12 }
    - { title: A4  Theoretical lightship, page: 13 }
    - { title: A5  Polar KG, page: 17 }
    - { title: References, page: 21 }
  figures:
    - image: inclining/fig-arrangement.png
      name: arrangement.png
      alt: General arrangement of the box catamaran model for Part A and Part B, in front elevation, side elevation and plan.
      caption: General arrangement, drawn in AutoCAD. Part A (solid ballast) and Part B (solid and water ballast) in front elevation, side elevation and plan.
    - image: inclining/fig-heel-a.png
      name: heel-part-a.png
      alt: The model upright and heeled, with the metacentre M, centre of gravity G and centre of buoyancy B marked.
      caption: The model at 0° and 5° heel, showing the pendulum deflection used to measure the angle of inclination and calculate GM.
    - image: inclining/fig-heel-b.png
      name: heel-part-b.png
      alt: Part B upright and heeled, with water in the end compartments; G moves to G′ and B to B′.
      caption: Part B, with water in the end compartments, upright and heeled. G moves to G′ and B to B′.
    - image: inclining/fig-gz.png
      name: gz-curves.png
      alt: GZ against heel angle from −5° to 5° for Part A and Part B, both close to straight lines through the origin.
      caption: GZ against heel for both parts, from the polar method in Appendix 5, with the line GZ = GM sin θ for each part's average GM.
  log:
    - level: error
      title: Sections 3.2 and 4 disagree about the polar method
      page: 9
      where: report.pdf, p. 9 and p. 10
      detail: Section 3.2 says the Part A polar result doesn't fully confirm Payne et al. (2022). The conclusions say it confirms them.
    - level: error
      title: Theoretical KG labelled as experimental
      page: 9
      where: report.pdf, p. 9, §3.2
      detail: 0.079529 m is given as the experimental lightship KG for Part B. That is the theoretical, FSE-corrected value; the experimental one is 0.078418 m.
    - level: warning
      title: Citation `imo2008is' on page 5 undefined
      page: 5
      where: report.pdf, p. 5, §2.1
      detail: The 2008 IS Code is quoted for the 24 m rule but isn't in the reference list, which has one entry.
    - level: warning
      title: Draft survey abandoned
      page: 3
      where: report.pdf, p. 3, §1.2
      detail: The tape couldn't be held upright without touching the model, so the draft comes from Archimedes' principle instead of being measured.
    - level: warning
      title: Inclinometer resolution
      page: 4
      where: report.pdf, p. 4, §1.6
      detail: ±0.05° is coarse against heel angles of 1.6° to 5°.
    - level: warning
      title: Model touched to stop it rocking
      page: 4
      where: report.pdf, p. 4, §1.6
      detail: Hands on the model to damp the oscillation may have moved its equilibrium.
    - level: warning
      title: Water ballast measured by volume
      page: 10
      where: report.pdf, p. 10, §4
      detail: Weighing it would have been more precise, and it probably explains Part B's larger initial heel, 0.93° against 0.6°.
    - level: warning
      title: Polar KG for Part B 12.3% below theory
      page: 9
      where: report.pdf, p. 9, §3.3
      detail: Put down to sloshing, surface tension and the inclinometer.
    - level: warning
      title: Free surface effect smaller than predicted
      page: 9
      where: report.pdf, p. 9, §3.4
      detail: GM fell by 0.005 m from Part A to Part B; the FSE correction predicted 0.00796 m.
    - level: warning
      title: Displacements differ by 1.07%
      page: 9
      where: report.pdf, p. 9, §3.3
      detail: 12.192 kg from the weights table against 12.062 kg weighed.
    - level: info
      title: Page headers dated 14/3/2026
      page: 2
      where: report.pdf, pp. 2–21
      detail: The cover says 26/3/2026.
card:
  stack: projects
  position: 7
  label: Inclining experiment
  meta: Naval architecture
  face: drawing
  image: projects/tiles/inclining.png
  pad: 8
---

```latex title="main.tex"
\documentclass[11pt,a4paper]{article}
\usepackage{siunitx, booktabs}
\usepackage[style=ieee]{biblatex}
\addbibresource{references.bib}

\title{The Inclining Experiment}
\author{J.~A. Brouwer}
\date{March 2026}

\begin{document}
\maketitle

% SEF427, Solent University. Marked 88%.

\section*{About}
A transverse stability investigation of a box
catamaran model. I inclined it in two conditions
to find its metacentric height, $GM$, and from
that the lightship $KG$: Part~A with solid ballast
in all four compartments, and Part~B with three of
them swapped for free water, to show the free
surface effect. The classical result is checked
with the polar method \cite{payne2022}.

\begin{tabular}{lrrr}
  \toprule
  Lightship $KG$ (mm) & Theory & Measured & Error \\
  \midrule
  Part A, classical   & 73.5 & 72.9 & \SI{-0.86}{\%} \\
  Part B, classical   & 79.5 & 78.4 & \SI{-1.40}{\%} \\
  Part A, polar       & 73.5 & 72.5 & \SI{-1.36}{\%} \\
  Part B, polar       & 79.5 & 69.7 & \SI{-12.3}{\%} \\
  \bottomrule
\end{tabular}

The free water cut $GM$ from \SI{0.2126}{m} to
\SI{0.2076}{m}: the free surface effect, if less
than the \SI{0.008}{m} its correction predicts.

\printbibliography
\end{document}
```

```bibtex title="references.bib"
@inproceedings{payne2022,
  author    = {Payne, G. and Goddard, R. and
               Gliddon, P. and Marshall, S.},
  title     = {Bringing the Naval Inclining
               Experiment into the 21st Century},
  booktitle = {Proceedings of the International
               Naval Engineering Conference
               (INEC 2022)},
  number    = {42},
  publisher = {IMarEST},
  address   = {London},
  year      = {2022}
}
```
