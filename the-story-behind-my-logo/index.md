# How a Rubik's Cube Became My Logo


Can you still see the Rubik's Cube in my logo? I can, but then again I drew it.

<!--more-->

Back in 2010 I wanted a G for Gräf. I love Rubik's Cubes. Look at one from a corner, split the little squares into triangles and you can see where I got the G from. The colours? I tried to match Google's logo at the time.

16 years later I wanted to freshen it up a bit. The G was 23 pixels off centre and some of the triangles didn't quite line up.

## What about the missing point?

Over the years I've become fascinated by geometry, especially the five [Platonic solids][platonic] and [Metatron's Cube][metatron]. So while redrawing the 17 triangles I thought, hang on, how much of that geometry is in there already?

![Metatron's Cube beside the G. The gold ring marks the only unused point, at the top right.](the-open-point.jpg)

Close the gaps between the triangles and their corners line up with **12 of the 13 points**. The 13th sits right where the G opens up.

I wish I could tell you I'd planned that in 2010.

## And the colours?

![The original 2010 logo, the brighter Spectrum version and the new Harmonic logo.](then-and-now.jpg)

I liked Spectrum, but have another look at the original. Start at the top right and follow the G. Eight colours, one orange triangle, then the same eight colours in the same order.

I kept that pattern and spaced the nine hues 40° apart on the OKLCH colour wheel. That's the version I'm going with. **Harmonic.**

## What if the G was inside the cube?

I tried putting the triangles on the outside first. They looked like stickers.

Turns out I only needed six of the 27 little cubes, the one in the middle of each face. I split each one into six identical wedges around a diagonal and coloured 17 of them.

Watch **Parallax** as the cube comes apart. You can see which pieces go where. In **Four views**, I cheated a bit. I fade from one arrangement to the next so the G comes back every quarter turn.

In my 3D version of Metatron's Cube, the five Platonic solids take turns inside the glass cube. Watch the octahedron. Its six tips sit right in the middle of the six glass faces. After the last solid, fine gold lines trace the edges of each wedge. As the colour fills in, the G comes back.

Drag a cube in any direction to turn it. Hold near the left or right edge to keep it spinning. On your phone, swipe on a title bar or outside the cubes to scroll the page.

<style>
.graef-cubes { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem; margin:1.5rem 0; }
@media (max-width:600px) { .graef-cubes { grid-template-columns:minmax(0,1fr); } }
.graef-cubes [data-cube] { position:relative; overflow:hidden; border-radius:12px; color:#f5f7fb; background:#0c111b; }
.graef-cubes [data-cube="four"] { color:#152337; background:#f0f3f7; }
.graef-cubes canvas { display:block; width:100%; height:auto; aspect-ratio:1; touch-action:none; touch-action:pinch-zoom; -webkit-touch-callout:none; -webkit-user-select:none; user-select:none; cursor:grab; outline-offset:-4px; }
.graef-cubes canvas:active { cursor:grabbing; }
.graef-cubes [data-cube="metatron"] { grid-column:1/-1; }
.graef-cubes [data-cube="metatron"] canvas { aspect-ratio:3/2; }
@media (max-width:600px) { .graef-cubes [data-cube="metatron"] canvas { aspect-ratio:1; } }
.graef-cubes .solid-name { position:absolute; inset:auto 0 10px; color:#f1dbaf; font-size:13px; line-height:20px; text-align:center; pointer-events:none; }
.graef-cubes strong, .graef-cubes button { position:absolute; top:0; padding:0 12px; line-height:36px; }
.graef-cubes strong { left:0; font-size:14px; pointer-events:none; }
@media (any-pointer:coarse) { .graef-cubes strong { right:0; pointer-events:auto; } }
.graef-cubes button { right:0; color:inherit; background:none; border:none; font-size:13px; cursor:pointer; outline-offset:-4px; }
.graef-cubes button:hover { text-decoration:underline; }
</style>
<div class="graef-cubes">
  <div data-cube="parallax">
    <strong>Parallax</strong>
    <canvas tabindex="0" aria-label="Parallax. Use the arrow keys to rotate the crystals and Home to align the G."></canvas>
    <button type="button" aria-label="Pause Parallax">Pause</button>
  </div>
  <div data-cube="four">
    <strong>Four views</strong>
    <canvas tabindex="0" aria-label="Four views. Use the arrow keys to rotate, or Shift and a horizontal arrow for a quarter turn."></canvas>
    <button type="button" aria-label="Pause Four views">Pause</button>
  </div>
  <div data-cube="metatron">
    <strong>Metatron's Cube</strong>
    <canvas tabindex="0" aria-label="Metatron's Cube shares six points with the glass cube as the five Platonic solids appear inside. Use arrow keys to rotate, Space to pause or play, and Home to reset."></canvas>
    <button type="button" aria-label="Pause Metatron's Cube">Pause</button>
    <span class="solid-name"></span>
  </div>
</div>
<script type="module" src="./cubes.js"></script>

## References

- [Platonic Solid][platonic], Wolfram MathWorld. The five regular solids and how they unfold.
- [Metatron's Cube][metatron], Wolfram MathWorld. The 13 points and the lines connecting them.

[platonic]: https://mathworld.wolfram.com/PlatonicSolid.html
[metatron]: https://mathworld.wolfram.com/MetatronsCube.html

