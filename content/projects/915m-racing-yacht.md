---
title: 9.15 m Racing Yacht
year: 2026
order: 80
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
# 9.15 m Racing Yacht

<div class="project-head">

| | |
| --- | --- |
| LOA | 9.15 m |
| Rules | ORC and IRC |
| Racing | Inshore and coastal, fully crewed |
| Hard constraint | Packs into a standard shipping container |
| Role | Designer |
| Tools | Python, my own design tooling |
| Status | Concept in progress |

</div>

What would a boat look like if every part of it had to earn its place? This project is my attempt to find out.

It is a concept for a 9.15 m racing yacht for high-level inshore and coastal racing under ORC and IRC, fully crewed. Rather than starting from a shape, I started from constraints: the rating rule, the wind and sea it will race in, and how it travels between events. Some constraints are hard; it has to pack into a standard shipping container. Others are wants, and part of the work is putting a price on each one, so the compromises are chosen rather than assumed.

The other half of the project is the method. I'm building a design pipeline in Python: a parametric hull modeller, a velocity prediction program, and performance models of increasing fidelity, from empirical data on real boats through to CFD. It treats the hull, rig and appendages as one coupled problem, so each pushes and pulls on the others, as a design spiral should.

The guiding principle is function over form. If it ends up looking right, it will be because it is the optimum.
