---
title: Keel Optimisation Pipeline
year: 2026
order: 50
description: yacht-cfd, an open-source Python pipeline that generates parameterised keel geometry, analyses it with XFOIL and AVL, and searches for the best design.
world: search
card:
  stack: projects
  position: 2
  label: Keel optimisation
  meta: Code
  face: drawing
  image: keel-geometry.png
  pad: 12
  note: Keel geometry, lofted from NACA sections.
search:
  logo:
    - "  _________                  ____  ______________________  .___.____     "
    - " /   _____/ ____ _____ ______\\   \\/  /\\_   _____/\\_____  \\ |   |    |    "
    - " \\_____  \\_/ __ \\\\__  \\\\_  __ \\     /  |    __)   /   |   \\|   |    |    "
    - " /        \\  ___/ / __ \\|  | \\/     \\  |     \\   /    |    \\   |    |___ "
    - "/_______  /\\___  >____  /__| /___/\\  \\ \\___  /   \\_______  /___|_______ \\"
    - "        \\/     \\/     \\/           \\_/     \\/            \\/            \\/"
  repo: https://github.com/Jacobus-Brouwer/yacht-cfd
  heartbeat: fastest keel
  stats: 4 sections validated · 57 angles of attack each at Re = 3 × 10⁶ · results cached by geometry hash
  suggestions:
    - q: fastest keel
      about: What the pipeline is for, once its solvers are validated.
      results: [fast, validation, geometry, cache, code]
    - q: NACA 0012 vs 0015
      about: Four sections run through XFOIL and checked against Report 824.
      results: [validation, geometry, code]
    - q: how much twist
      about: Lofted with taper and a linear twist from root to tip.
      results: [geometry, avl, fast]
    - q: does a keel want sweep?
      about: Not yet a parameter. The planform takes chord, span and twist.
      results: [sweep, geometry, avl]
    - q: balanced spade keel
      about: The first target. Version 1 designs one balanced spade keel.
      results: [spade, geometry, boat]
    - q: best keel for a 9.15 m
      about: The boat the pipeline is being built for.
      results: [boat, fast, spade]
  results:
    - id: fast
      title: "Fastest keel: not found yet"
      url: yacht-cfd › next stage
      snippet: The search starts once the solvers are validated. The next stage reproduces Ljungqvist's published YD40 keel optimisation, with a Gaussian process surrogate to cut the number of evaluations it needs.
      keywords: fastest best fast optimise optimisation optimiser search ljungqvist yd40 surrogate gaussian process next
    - id: validation
      title: Validation against NACA Report 824
      url: yacht-cfd › scripts › validate.py
      href: https://github.com/Jacobus-Brouwer/yacht-cfd/blob/main/scripts/validate.py
      snippet: Lift, drag and drag polar for NACA 0012, 2412, 4412 and 0015 at Re = 3 × 10⁶, XFOIL through the pipeline (lines) against wind-tunnel measurements (points). Lift agrees within experimental scatter into pre-stall; drag shows XFOIL's usual underprediction, the same for every section.
      image: static/keel/validation.png
      imageAlt: Lift, drag and drag polar for four NACA sections, XFOIL lines against Report 824 points
      keywords: naca 0012 0015 2412 4412 section sections xfoil validation validate report 824 lift drag polar vs wind tunnel
    - id: geometry
      title: A tapered, twisted keel from NACA sections
      url: yacht-cfd › geometry › avl_surface.py
      href: https://github.com/Jacobus-Brouwer/yacht-cfd/blob/main/geometry/avl_surface.py
      snippet: NACA 0012 sections at six stations, root chord 1.00 m, tip chord 0.60 m, span 1.50 m, and a linear twist to −3° at the tip. Chord, taper, span and twist are the planform's parameters.
      image: static/keel/geometry.png
      imageAlt: Keel planform lofted from NACA 0012 sections at six stations, root chord 1.00 m, tip chord 0.60 m, span 1.50 m, twist −3°
      keywords: twist taper chord span planform geometry loft lofted keel naca 0012 stations
    - id: sweep
      title: "Sweep: not a parameter yet"
      url: yacht-cfd › geometry › avl_surface.py
      snippet: The AVL surface is a trapezoidal planform with a NACA section at root and tip, and chord and twist interpolated linearly between them. Sweep would add a leading-edge offset along the span; it is still to come.
      keywords: sweep swept rake leading edge planform trapezoidal
    - id: avl
      title: Spanwise loading with AVL
      url: yacht-cfd › scripts › avl_loading.py
      href: https://github.com/Jacobus-Brouwer/yacht-cfd/blob/main/scripts/avl_loading.py
      snippet: AVL runs once per geometry over a list of angles of attack and returns the strip forces, with the induced angle of attack at each station. Strip theory combines these with XFOIL's section drag.
      keywords: avl spanwise loading strip theory induced angle lift distribution vortex lattice
    - id: cache
      title: Results cached by geometry hash
      url: yacht-cfd › cache › store.py
      href: https://github.com/Jacobus-Brouwer/yacht-cfd/blob/main/cache/store.py
      snippet: A geometry's parameters are written as canonical JSON and hashed with SHA-256, and its results are stored in Parquet under that hash with the solver and its version, so no geometry is evaluated twice.
      keywords: cache cached hash sha-256 sha256 parquet store results evaluations
    - id: spade
      title: "Version 1: a balanced spade keel"
      url: yacht-cfd › README
      href: https://github.com/Jacobus-Brouwer/yacht-cfd#readme
      snippet: The first version of the pipeline targets a single balanced spade keel, one part of the design pipeline behind the 9.15 m racing yacht.
      keywords: balanced spade keel version 1 first target
    - id: boat
      title: 9.15 m Racing Yacht
      url: jacobusbrouwer.com › projects › 9.15 m racing yacht
      href: projects/915m-racing-yacht
      snippet: An inshore and coastal racing yacht for ORC and IRC, designed backwards from its requirements. The keel pipeline is one part of the design pipeline behind it.
      keywords: 9.15 9.15m 915 boat yacht racing orc irc design
    - id: code
      title: yacht-cfd on GitHub
      url: github.com › Jacobus-Brouwer › yacht-cfd
      href: https://github.com/Jacobus-Brouwer/yacht-cfd
      snippet: Open-source Python. A NACA 4-digit section generator, wrappers for XFOIL and AVL, and the results cache.
      keywords: code github repo repository source python yacht-cfd open source
---
# Keel Optimisation Pipeline

An open-source pipeline that generates parameterised keel geometry, analyses it and searches for the best-performing design. It is one part of the design pipeline behind the [[915m-racing-yacht|9.15 m racing yacht]]. Version 1 targets a single balanced spade keel. The parts built so far:

- a NACA 4-digit section generator;
- an XFOIL wrapper, validated against NACA Report 824;
- an AVL wrapper for the spanwise loading;
- a strip-theory model that combines XFOIL section drag with the induced angle of attack along the span from AVL;
- a results cache keyed on the geometry and the solver versions.

![[keel-geometry.png]]
*A tapered, twisted keel generated by the pipeline: NACA 0012 sections, root chord 1.00 m, tip chord 0.60 m, span 1.50 m, tip twist −3°.*

![[keel-validation.png]]
*Validation against NACA Report 824 at Re = 3 × 10⁶: lift, drag and drag polar for four NACA sections, XFOIL through the pipeline (lines) against wind-tunnel measurements (points). Lift agrees within experimental scatter into pre-stall; drag shows XFOIL's usual systematic underprediction, the same for every section.*

The next stage is to reproduce Ljungqvist's published YD40 keel optimisation, using a Gaussian process surrogate to reduce the number of evaluations needed.

The code is [yacht-cfd on GitHub](https://github.com/Jacobus-Brouwer/yacht-cfd).
