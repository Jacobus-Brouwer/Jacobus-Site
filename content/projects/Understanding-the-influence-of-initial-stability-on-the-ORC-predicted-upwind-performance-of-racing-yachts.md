---
title: Understanding the influence of initial stability on the ORC-predicted upwind performance of racing yachts
year: 2026
order: 30
world: editor
description: Technical writing. How the ORC VPP rates initial stability upwind, tested against 1,986 ORC certificates.
editor:
  name: Initial stability and ORC upwind performance
  position: 1
  window: Initial stability and ORC-predicted upwind performance
  pdf: projects/brouwer-2026-initial-stability-orc-upwind.pdf
  pages:
    dir: stability
    count: 5
    width: 902
    height: 1275
  outline:
    - { title: 1  Introduction, page: 1 }
    - { title: 2  Metacentric height and stability, page: 1 }
    - { title: 3  Stability and upwind performance, page: 2 }
    - { title: 4  Evidence from ORC certificates, page: 3 }
    - { title: 5  Conclusion, page: 4 }
    - { title: References, page: 4 }
  figures:
    - image: stability/fig-crew-share.png
      name: crew-share.png
      alt: Scatter of the crew's share of righting moment at 20° heel against sailing length for 1,986 yachts, falling from about 0.37 for 6 to 9 m boats to 0.23 for 12 to 20 m.
      caption: The crew's share of righting moment at 20° heel against IMS sailing length, for 1,986 ORC-certified monohulls. Diamonds are band medians with their inter-quartile range.
    - image: stability/fig-gm-dlr.png
      name: gm-vs-dlr.png
      alt: Two scatters of GM over maximum beam against the log of the displacement–length ratio, hull only and with crew, both falling as boats get heavier for their length.
      caption: Lightship GM/Bmax (a) and crew-inclusive GMcrew/Bmax (b) against ln(∇/L³), the displacement–length ratio. Spearman ρ is −0.77 and −0.80.
    - image: stability/fig-beat-vmg.png
      name: beat-vmg.png
      alt: Rated beat VMG against stiffness in ten bins, at 6 and 20 knots, hull only and with crew. The 20 knot line is steeper and keeps rising; the 6 knot line levels off.
      caption: Rated beat VMG at 6 and 20 kn, relative to length and displacement, in ten bins of stiffness, hull only (a) and with crew (b). Bars are 95% confidence intervals.
  log:
    - level: warning
      title: Other causes not controlled for
      page: 4
      where: p. 4, §5
      detail: Rig size, hull series, hull form and ballast ratio aren't in the model, and may be why tender boats rate 3.4% slower even in 6 kn.
    - level: warning
      title: No leeway or yaw balance in the VPP
      page: 4
      where: p. 4, §5
      detail: Keels and rudders differ only through simplified induced-drag terms.
    - level: warning
      title: Crew placed at half the maximum beam
      page: 2
      where: p. 2, §2 and p. 4, §5
      detail: The crew's moment uses the certificate's declared crew weight, all at Bmax/2, which the conclusion itself calls unrealistic.
    - level: warning
      title: Righting moment extrapolated from 1° to 20°
      page: 2
      where: p. 2, §2
      detail: The certificate's 1° value is extended linearly, ignoring the shape of the GZ curve.
    - level: warning
      title: GM is a small-angle measure
      page: 1
      where: p. 1, §2
      detail: It holds to about 5–10° of heel, and racing yachts sail upwind at more.
    - level: warning
      title: The VPP's prediction, not speed on the water
      page: 3
      where: p. 3, §4
      detail: Every result is how the ORC VPP rates stability, not how fast the boats sailed.
    - level: info
      title: The stiffest bins levels off
      page: 3
      where: p. 3, §4
      detail: Should read "level off".
card:
  stack: projects
  position: 7
  label: Technical writing
  meta: Reports
  face: editor
  codeStart: 19
  code:
    - "% === TITLE ==="
    - "\\title{Understanding the influence of initial stability on the \\\\"
    - "ORC-predicted upwind performance of racing yachts}"
    - "\\author{J.\\ A.\\ Brouwer}"
    - "\\date{\\today}"
    - "\\begin{document}"
    - "\\maketitle"
    - "% =============================== SECTION 1 ======================================"
    - "\\section*{About}"
    - "A short piece of technical writing on when stability pays"
    - "upwind. A yacht's metacentric height doesn't change its"
    - "resistance; it sets how much sail it can carry before it"
---

```latex title="main.tex"
\documentclass[11pt,a4paper]{article}
\usepackage[margin=25mm]{geometry}
\usepackage[british]{babel}
\usepackage{amsmath}
\usepackage{graphicx}
\usepackage[font=small,labelfont=bf]{caption}
\usepackage{parskip}
\usepackage{siunitx}
\usepackage{amssymb}
\DeclareSIUnit{\knot}{kn}
\usepackage[section]{placeins}
\usepackage{csquotes}
\usepackage[hidelinks]{hyperref}
\usepackage[style=authoryear,backend=biber,maxcitenames=2,uniquename=false]{biblatex}
\addbibresource{references.bib}
\DeclareDelimFormat{nameyeardelim}{\addcomma\space}
\DeclareFieldFormat{urldate}{\mkbibbrackets{Accessed: #1}}
\renewbibmacro{in:}{}
% === TITLE ===
\title{Understanding the influence of initial stability on the \\
ORC-predicted upwind performance of racing yachts}
\author{J.\ A.\ Brouwer}
\date{\today}
\begin{document}
\maketitle
% =============================== SECTION 1 ======================================
\section*{About}
A short piece of technical writing on when stability pays
upwind. A yacht's metacentric height doesn't change its
resistance; it sets how much sail it can carry before it
has to depower. I tested that against 1,986 ORC
certificates \parencite{orccerts}, comparing $GM/B_{\max}$,
with and without the crew's righting moment, to the beat
VMG the ORC VPP \parencite{orc2026vpp} rates each boat for
its length and displacement.

The VPP rates the most tender tenth of the fleet
\SI{5.3}{\%} slower upwind in \SI{20}{\knot}, against
\SI{3.4}{\%} in \SI{6}{\knot}: stiffness pays more in a
breeze, and levels off in light airs. It complements
\textcite{boyd2020}, who reconstructed IOR-era yachts and
predicted their speed with a VPP.

\printbibliography
\end{document}
```

```bibtex title="references.bib"
@article{boyd2020,
  author  = {Boyd, Stephen W.},
  title   = {Analysis of yacht performance under the {IOR} rule: the relationship between geometry and speed potential},
  journal = {International Journal of Maritime Engineering},
  year    = {2020},
  volume  = {162},
  number  = {A4},
  url     = {https://intmaritimeengineering.org/index.php/ijme/article/view/1150/360}
}

@manual{orc2026vpp,
  author       = {{Offshore Racing Congress}},
  title        = {{ORC} {VPP} Documentation 2026},
  organization = {Offshore Racing Congress},
  year         = {2026},
  url          = {https://orc.org/uploads/files/Rules-Regulations/2026/ORC-SY-VPP-documentation2026.pdf},
  urldate      = {2026-11-17}
}

@inproceedings{keuning1999,
  author    = {Keuning, J. A. and Sonnenberg, U. B.},
  title     = {Approximation of the calm water resistance on a sailing yacht based on the {Delft Systematic Yacht Hull Series}},
  booktitle = {Proceedings of the 14th Chesapeake Sailing Yacht Symposium},
  address   = {Annapolis, MD},
  year      = {1999},
  doi       = {10.5957/csys-1999-014}
}

@inproceedings{deakin2009,
  author    = {Deakin, Barry},
  title     = {Stability regulation of very large sailing yachts},
  booktitle = {Proceedings of the 10th International Conference on Stability of Ships and Ocean Vehicles ({STAB} 2009)},
  year      = {2009},
  pages     = {171--180}
}

@book{larsson2022,
  author    = {Larsson, Lars and Eliasson, Rolf E. and Orych, Michal},
  title     = {Principles of Yacht Design},
  edition   = {5},
  publisher = {Bloomsbury Publishing Plc},
  address   = {London, New York: Adlard Coles},
  year      = {2022}
}

@misc{orccerts,
  author       = {{Offshore Racing Congress}},
  title        = {{ORC} International and Club certificates, 2021--2026},
  howpublished = {Accessed via ORC Sailor Services},
  year         = {2026}
}

```
