---
title: Portfolio
tags:
  - portfolio
  - design
---
[[index|ABOUT]]   [[portfolio|PORTFOLIO]]   [[blog/index|BLOG]]   [[cv|CV]]    [[contact|CONTACT]]


# Portfolio

Current projects first, followed by coursework from my year at Southampton Solent University.

---

## ORC Sportsboat Concept

**Personal design project · in progress** · Maxsurf

A 9.15 m sportsboat designed around the ORC rule from the start, while still able to race coastal events. The MAT 11 was the starting inspiration.

What's driving the design so far:

- **Fast for its length in nearly all wind speeds.** The hull has minimal overhangs. I dropped an earlier concept with a long transom overhang to avoid dragging a wet transom in light air.
- **Righted mainly by crew weight.** A fairly tender hull, with righting moment moved from the bulb to the crew to cut displacement. I'm checking stability in Maxsurf.
- **Appendage placement.** I'm choosing the keel and rudder positions with hull–appendage wave interference in mind, balanced against weight distribution, lift and how well the boat helms.
- **Hull form.** The current concept has a chine just above the waterline running into vertical topsides, with an inverse sheer.

The project is at the research and concept stage.

%% Image slot: drop orc-sportsboat-profile.png into content/, then delete this line and the closing marker
![[orc-sportsboat-profile.png]]
%%

%% Image slot: orc-sportsboat-chine-section.png
![[orc-sportsboat-chine-section.png]]
%%

---

## SuMoth Challenge

**University of Southampton team · 2026/27**

SuMoth is a student competition to design, build and race a more sustainable foiling Moth. This year our team is:

- redesigning the wing bars, rudder gantry and main vertical foils, with the hull modified so the foils can be adjusted with wedges;
- replacing last year's carbon-tube rudder gantry, which snapped while racing because the fibres weren't oriented correctly for the loads;
- building a new marine-ply hull using the tortured-ply method.

For the new hull, I've proposed a simpler alternative: a half-cylinder main hull with a separate multi-panel conical bow and a one- or two-piece steamed-ply deck.

%% Image slot: sumoth-boat.jpg
![[sumoth-boat.jpg]]
%%

%% Image slot: sumoth-hull-concept.jpg
![[sumoth-hull-concept.jpg]]
%%

%% Image slot: sumoth-gantry.jpg (the snapped gantry)
![[sumoth-gantry.jpg]]
%%

---

## Floating Tidal Turbine

**Group design project · 2026/27**

Our group is designing a floating tidal turbine based on Magallanes Renovables' designs, for a site in the Faroe Islands set in the brief. We're optimising primarily for material weight and cost, and designing for very harsh conditions, vibration and robustness. We're likely to use cored carbon composite blades, with the blade geometry modelled on a whale fin.

My part is researching how to design for bending moment and how to reduce transmission losses.

%% Image slot: tidal-concept.png
![[tidal-concept.png]]
%%

---

## Keel Optimisation Pipeline

**Personal open-source project** · Python, XFOIL, AVL, Git · [GitHub →](https://github.com/Jacobus-Brouwer/yacht-cfd)

An open-source pipeline that generates parameterised keel geometry, analyses it and searches for the best-performing design. Version 1 targets a single balanced spade keel. The parts built so far:

- a NACA 4-digit section generator;
- an XFOIL wrapper, validated against NACA Report 824;
- an AVL wrapper for the spanwise loading;
- a strip-theory model that combines XFOIL section drag with the induced angle of attack along the span from AVL;
- a results cache keyed on the geometry and the solver versions.

The next stage is to reproduce Ljungqvist's published YD40 keel optimisation, using a Gaussian process surrogate to reduce the number of evaluations needed.

---

*The projects below are coursework from my year of Yacht & Powercraft Design at Southampton Solent University (2025/26).*

---

## Inclining Experiment

**SEF427 Naval Architecture · 88%** · AutoCAD, Excel, lab testing

A transverse stability investigation on a box-shaped catamaran model. The experiment measures metacentric height (GM) by the inclining method in two conditions: solid ballast, and solid ballast with free water to show the free surface effect.

![[catamaran-heel-test.png]]

The model at 0° and 5° heel, showing the pendulum deflection used to measure the angle of inclination and calculate GM.

![[catamaran-experiment-drawing.png]]

General arrangement drawn in AutoCAD, showing Part A (solid ballast) and Part B (solid and water ballast) in front elevation, side elevation and plan.

| Metric | Theoretical | Experimental | Discrepancy |
|---|---|---|---|
| GM (solid ballast) | 0.2169 m | 0.2340 m | 7.9% |
| GM (free surface) | 0.2114 m | 0.2645 m | 25.1% |
| FSE correction | 0.00794 m | — | — |

%% Image slot: inclining-gm-plot.png
![[inclining-gm-plot.png]]
%%

---

## Model Sailboat Design

**Rating-rule model yacht** · Maxsurf, AutoCAD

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

%% Image slot: model-yacht-hull-render.png
![[model-yacht-hull-render.png]]
%%

%% Image slot: model-yacht-lines-plan.png and model-yacht-lines-plan.pdf
![[model-yacht-lines-plan.png]]
[[model-yacht-lines-plan.pdf|Download the full-size lines plan (PDF) →]]
%%

%% Image slot: model-yacht-sail-keel-plan.png and model-yacht-sail-keel-plan.pdf
![[model-yacht-sail-keel-plan.png]]
[[model-yacht-sail-keel-plan.pdf|Download the full-size sail and keel plan (PDF) →]]
%%

%% Image slot: model-yacht-photo.jpg (the wooden one-design with my keel and rig)
![[model-yacht-photo.jpg]]
%%

---

## Dory Hull Design

**Semester 1** · Maxsurf, AutoCAD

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

%% Image slot: dory-hydrostatics.png
![[dory-hydrostatics.png]]
%%

---

*Want to discuss a project or collaborate? Head over to my [[contact|contact page]].*
