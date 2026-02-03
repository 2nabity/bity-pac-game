---
inclusion: always
---
<!------------------------------------------------------------------------------------
   Add rules to this file or a short description and have Kiro refine them for you.
   
   Learn about inclusion modes: https://kiro.dev/docs/steering/#inclusion-modes
-------------------------------------------------------------------------------------> 

# VTEX Pac-Map Visual & Design Steering Rules

These steering rules guide all **visual, UI, and game-feel decisions** for the VTEX Pac-Map game. They ensure the game stays on-brand, readable, and fun while maintaining a retro Pac-Man vibe with modern polish.

---

## Brand & Color Scheme

When creating UI elements, sprites, effects, or environments, prioritize **VTEX branding first**, then complement it with dark, high-contrast visuals.

### Primary Brand Color (VTEX)
- **VTEX Pink**: `#F71964`
  - Primary brand color
  - Used for:
    - Player character highlights
    - Key UI elements (score, lives, start button)
    - Important collectibles or power states
    - Accents in the VTEX logo maze

### Supporting Accent Colors
- **White**: `#FFFFFF`
  - Primary text
  - Maze outlines when needed
- **Black**: `#000000`
  - Base background
  - Empty maze space
- **Dark Gray**: `#1A1A1A` – `#2A2A2A`
  - Secondary backgrounds
  - UI containers and overlays

> VTEX Pink should be **used intentionally** as a highlight and identity anchor, not as a full-screen fill.

---

## Map & Environment Rules

- The **game map must visually resemble the VTEX logo**
- The letters **V T E X form the playable maze**
- Pac-Man must be able to:
  - Walk **inside the letters**
  - Follow **borders and inner paths**
  - Respect walls formed by the logo edges
- Logo readability is important, but **gameplay clarity comes first**
- Start with a simplified, blocky version of the logo and refine later

---

## Player Character (Pac-Man Variant)

- Pac-Man–style movement and behavior
- Styled with:
  - VTEX Pink (`#F71964`) as the main color or accent
  - Simple, readable silhouette
- Clear chomping animation (even 2–3 frames is enough)
- Must clearly stand out from the maze and ghosts

---

## Enemies (Ghosts – Competitors)

- Each competitor ghost must:
  - Have a **distinct color or icon**
  - Be easily recognizable at a glance
- Ghost movement should feel:
  - Slightly floaty
  - Smooth and readable
- Advanced personalities (chaser, ambusher, random) are **nice-to-have**, not required initially

---

## Collectibles (Red Bull)

- Red Bull cans are the main pickups
- Visual rules:
  - Bright and high-contrast against dark background
  - Small idle animation (bounce, glow, or pulse)
- Optional later:
  - “Power Bull” variant with glow or aura

---

## Interaction & Feedback

- Smooth animations for:
  - Player movement
  - Collecting items
  - Ghost collisions
- Strong visual feedback:
  - Screen shake on hit
  - Particle burst on pickup
  - Flash or pulse on win/lose
- Clear visual hierarchy:
  - Player > Ghosts > Collectibles > Maze > Background

---

## Game Feel Guidelines

- Target **60 FPS**
- Immediate response to player input
- Retro arcade feel with modern smoothness
- Pixel-art–inspired visuals are encouraged
- No visual clutter inside the maze paths

---

## Accessibility & Clarity

- Maintain high contrast between:
  - Player and maze
  - Ghosts and background
  - UI text and overlays
- Avoid using color alone to convey critical information
- Use shapes, outlines, or icons where possible

---

## Open Design Questions (must ask user)

- How should **gravity** work?
  - A) No gravity (classic Pac-Man)
  - B) Light gravity with ramps/slopes
  - C) Special gravity zones inside letters
- Preferred visual density:
  - A) Very minimal / arcade
  - B) Balanced
  - C) Highly polished with effects

-- Ask clarifying questions and do not move forward with assumptions unless user confirms

