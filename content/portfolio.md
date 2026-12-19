---
title: Portfolio
description: Racing yacht design, foiling Moth, tidal turbine and keel optimisation projects by Jacobus Brouwer, plus first-year naval architecture coursework.
tags:
  - portfolio
  - design
---
# Portfolio

Current projects first, then coursework from my first year at Southampton Solent University.

- [[#9.15 m Racing Yacht Concept|9.15 m racing yacht concept]]
- [[#SuMoth Challenge|SuMoth Challenge]]
- [[#Floating Tidal Turbine|Floating tidal turbine]]
- [[#Keel Optimisation Pipeline|Keel optimisation pipeline]]
- [[#Coursework at Southampton Solent University|Coursework]]: inclining experiment, model sailboat, dory

## 9.15 m Racing Yacht Concept

| Role | Tools | Status |
| --- | --- | --- |
| Designer, personal project | Python, Maxsurf | Concept in progress |

What would a boat look like if every part of it had to earn its place? This project is my attempt to find out.

It is a concept for a 9.15 m racing yacht for high-level inshore and coastal racing under ORC: fully crewed, sailed hard, and raced every day of a regatta week. Rather than starting from a shape, I started from constraints: the rating rule, the wind and sea it will race in, and how it travels between events. Some constraints are hard; it has to pack into a standard shipping container. Others are wants, and part of the work is putting a price on each one, so the compromises are chosen rather than assumed.

The other half of the project is the method. I'm building a design pipeline in Python: a parametric hull modeller, a velocity prediction program, and performance models of increasing fidelity, from empirical data on real boats through to CFD. It treats the hull, rig and appendages as one coupled problem, so each pushes and pulls on the others, as a design spiral should.

The guiding principle is function over form. If it ends up looking right, it will be because it is the optimum.

## SuMoth Challenge

| Role | Team | Year |
| --- | --- | --- |
| Team member | University of Southampton | 2026–27 |

SuMoth is a student competition to design, build and race a more sustainable foiling Moth. This year our team is:

- redesigning the wing bars, rudder gantry and main vertical foils, with the hull modified so the foils can be adjusted with wedges;
- replacing last year's carbon-tube rudder gantry, which snapped while racing because the fibres weren't oriented correctly for the loads;
- building a new marine-ply hull using the tortured-ply method.

![[sumoth-boat.jpg|520]]
*The Southampton SuMoth boat.*

## Floating Tidal Turbine

| Role | Team | Year |
| --- | --- | --- |
| Bending moment and transmission losses | Group design project | 2026–27 |

Our group is designing a floating tidal turbine based on Magallanes Renovables' designs, for a site in the Faroe Islands. We're optimising primarily for material weight and cost, and designing for very harsh conditions, vibration and robustness. We're likely to use cored carbon composite blades, with the blade geometry modelled on a whale fin.

My part is researching how to design for bending moment and how to reduce transmission losses.

![[tidal-concept.jpg|300]]
*Early-stage rotor concept.*

## Keel Optimisation Pipeline

| Role | Tools | Code |
| --- | --- | --- |
| Sole developer | Python, XFOIL, AVL, Git | [yacht-cfd on GitHub](https://github.com/Jacobus-Brouwer/yacht-cfd) |

An open-source pipeline that generates parameterised keel geometry, analyses it and searches for the best-performing design. It is one part of the design pipeline behind the 9.15 m concept. Version 1 targets a single balanced spade keel. The parts built so far:

- a NACA 4-digit section generator;
- an XFOIL wrapper, validated against NACA Report 824;
- an AVL wrapper for the spanwise loading;
- a strip-theory model that combines XFOIL section drag with the induced angle of attack along the span from AVL;
- a results cache keyed on the geometry and the solver versions.

The next stage is to reproduce Ljungqvist's published YD40 keel optimisation, using a Gaussian process surrogate to reduce the number of evaluations needed.

## Coursework at Southampton Solent University

Projects from my first year of Yacht & Powercraft Design (2025–26).

### Inclining Experiment

| Module | Tools | Result |
| --- | --- | --- |
| SEF427 Naval Architecture | AutoCAD, Excel, lab testing | 88% |

A transverse stability investigation on a box-shaped catamaran model. The experiment measures metacentric height (GM) by the inclining method in two conditions: solid ballast, and solid ballast with free water to show the free surface effect.

![[catamaran-heel-test.png]]
*The model at 0° and 5° heel, showing the pendulum deflection used to measure the angle of inclination and calculate GM.*

![[catamaran-experiment-drawing.png]]
*General arrangement drawn in AutoCAD: Part A (solid ballast) and Part B (solid and water ballast) in front elevation, side elevation and plan.*

| Metric | Theoretical | Experimental | Discrepancy |
|---|---|---|---|
| GM (solid ballast) | 0.2169 m | 0.2340 m | 7.9% |
| GM (free surface) | 0.2114 m | 0.2645 m | 25.1% |
| FSE correction | 0.00794 m | — | — |

I wrote up what the experiment taught me, including a comparison with the polar method, in [[blog/why-stability-matters|Why stability matters]].

### Model Sailboat Design

| Tools | Year |
| --- | --- |
| Maxsurf, AutoCAD | 2025–26 |

A model sailing yacht designed to a class rating rule. I did the hull design and hydrostatics in Maxsurf and drew the lines plan, sail and keel plan and construction plan in AutoCAD. The year ran out before we could build and race our own hulls, so the class built wooden one-design models instead, each with our own keel and sail plan.

| Parameter | Value |
| --- | --- |
| LOA | 78 cm |
| LWL | 66 cm |
| L | 72 cm |
| BOA | 19.5 cm |
| Sail area | 2916 cm² |
| Displacement | 2167 g |
| Cp | 0.52 |
| Keel draft | 35 cm |
| Ballast ratio | 0.70 |
| GM | 0.232 m |
| Rating, (L + √SA) / 1.8 | 70.0 |

![[model-yacht-lines-plan.png]]
*Lines plan, A3 at 1:3. [[model-yacht-lines-plan.pdf|Download the full-size PDF]].*

### Dory Hull Design

| Tools | Year |
| --- | --- |
| Maxsurf, AutoCAD | 2025–26 |

Lines plan for a 5.21 m dory: profile, half-breadth plan, body plan and hydrostatics.

![[dory-lines-plan.png]]

| Parameter | Value |
|---|---|
| LOA | 5.21 m |
| LWL | 4.0 m |
| Displacement | 200 kg |
| BOA | 0.138 m |
| GM | 0.06 m |
| Cp | 0.50 |
| Cb | 0.49 |

Looking back, I would present the drawing differently: the second plan view below the half-breadth plan should have been the sectional area curve. The low GM should also have sent me back to the hull form and my stability calculations much earlier in the design spiral.

Want to discuss a project? [[contact|Get in touch]].
