---
title: 9.15 m Racing Yacht
year: 2026
order: 80
world: sheet
subtitle: Concept, 2026
sheet:
  layout: carbon
  carbon: sumoth-carbon.jpg
  drawing: container-lines.png
  alt: "A lines plan of a 40 ft high-cube shipping container, drawn as if it were a hull: profile, plan and body plan, every station identical, and its block coefficient 1.000."
  code:
    - JABU 000915 0
    - 45G1
  issued: 21/12/2026
  drawn: J. A. Brouwer
  number: "001"
  scale: "1:50, mm"
  title: 40 ft High Cube Linesplan
  cad:
    fp: 2285.14
    st0: 2285.14
    st10: 212.5
    mmpx: 5.88235
    base: 687.82
    cl: 1065.05
    split: 772.82
    plan: 1323.28
    bp: 2412.64
    bpcl: 2747.37
  figure:
    image: bmax-flare.png
    alt: "Two plots of the widest beam at the sheer that fits through the door of a 40 ft high-cube container, against the topsides' height from the sheer and their flare from vertical. Beam falls from about 3.3 m with low or steeply flared topsides to 2.4 m with 1 m of near-vertical topsides. A dashed contour marks the Cape 31's 3.10 m beam."
    caption: "How much beam at the sheer still fits through the door of a 40 ft high-cube container, against the height of the topsides and their flare from vertical (D = 1.2 m). The dashed line is the Cape 31's 3.10 m beam."
description: A 9.15 m inshore and coastal racing yacht for ORC and IRC, designed backwards from its requirements, and the design pipeline behind it.
card:
  stack: boats
  position: 1
  label: 9.15 m
  meta: Concept
  face: big
  big: 9.15 m
  lines:
    - A concept for an inshore and coastal racing yacht, designed backwards from its requirements.
---
What would a boat look like if every part of it had to earn its place? This project is my attempt to find out.

It is a concept for a 9.15 m racing yacht for high-level inshore and coastal racing under ORC and IRC, fully crewed. Rather than starting from a shape, I started from constraints: the rating rule, the wind and sea it will race in, and how it travels between events. Some are hard; it has to pack into a standard shipping container. Others are wants, and part of the work is putting a price on each one, so the compromises are chosen rather than assumed.

The other half is the method. I'm building a design pipeline in Python: a parametric hull modeller, a velocity prediction program, and performance models from empirical data on real boats through to CFD. It treats the hull, rig and appendages as one coupled problem, as a design spiral should.

The guiding principle is function over form. If it ends up looking right, it will be because it is the optimum.
