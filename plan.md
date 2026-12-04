# Career OS — Phase 1 Plan

## Scope

Phase 1 establishes the product foundation: a premium responsive dashboard shell, route-aware sidebar navigation, a coherent dark visual system, reusable status/progress surfaces, and route placeholders for the interconnected Career OS modules. No business data, authentication flow, database schema expansion, or AI calls are introduced in this phase.

## Implementation approach

- Preserve the initialized React + TypeScript + Vite + Tailwind v4 + Wouter stack.
- Use the existing `client/src/components/ui/button.tsx` and Lucide icon dependency rather than adding a UI framework.
- Keep the route list explicit in `client/src/App.tsx` and mirror it in `public/manus-routes.json`.
- Build the shell in `client/src/pages/Home.tsx` as a small set of typed, reusable view components so later modules can replace their route foundations without redesigning the application frame.
- Keep all Phase 1 content clearly presentational and avoid fabricating real opportunity, job, deadline, or recommendation data.
- Keep the existing server, tRPC, authentication, and Drizzle scaffolding intact for later phases.

## Project structure

- `client/src/App.tsx`: global providers and route registration.
- `client/src/pages/Home.tsx`: shell, dashboard overview, and route-aware module foundation views.
- `client/src/index.css`: theme tokens, dark surfaces, gradients, responsive primitives, and motion.
- `client/index.html`: document metadata and typography loading.
- `public/manus-routes.json`: source-of-truth route manifest for the dev gateway.
- `drizzle/`, `server/`, `shared/`: preserved backend and database foundation for subsequent phases.

## Design direction

Three possible directions were considered:

1. **Neon command center** — a dark, data-dense operating system with electric gradients and technical signals (0.06).
2. **Editorial career atlas** — a warm, magazine-like career journal with layered serif typography and muted earth tones (0.08).
3. **Soft academic studio** — a bright, calm workspace with paper surfaces and restrained blue accents (0.07).

Chosen direction: **Neon command center**.

### Design Movement

A premium SaaS control room with a restrained cybernetic edge: dark graphite foundations, luminous warm gradients, and high-contrast data surfaces.

### Core Principles

- Make progress legible at a glance.
- Use warm gradient signals to create momentum, not decoration.
- Pair dense information with generous breathing room.
- Make every navigation item feel like a next step in one connected journey.

### Color Philosophy

Graphite and near-black surfaces create focus and let pink, orange, and yellow signals feel earned. Pink represents possibility, orange represents action, and yellow represents evidence or momentum. Muted blue-gray text keeps the interface calm and readable between those signals.

### Layout Paradigm

A persistent left rail anchors the operating system while the content canvas uses asymmetric feature cards: one dominant next-action panel, then supporting progress and signal panels. On smaller screens, the rail becomes a focused drawer and the canvas becomes a vertical sequence.

### Signature Elements

- A small gradient “orbit” mark used as the Career OS wordmark.
- Thin gradient progress rails and signal dots for career momentum.
- Rounded dark-glass cards with a soft warm glow on hover.

### Interaction Philosophy

Navigation should feel like moving through a map, not opening disconnected pages. Buttons use direct verbs and always lead to a route or a visible next state. Hover and focus states add a quiet lift rather than an aggressive animation.

### Animation

Use 180–260ms ease-out transitions for cards, buttons, drawers, and nav states. Ambient gradient glows drift slowly and remain subtle. Progress rails animate once on load, and the mobile drawer uses a short slide/fade transition. Avoid continuous motion in dense data regions.

### Typography System

Use a geometric display face for headings (`Space Grotesk`, with system fallbacks) and a neutral sans stack for body copy. Large headings are tight and confident; eyebrow labels are uppercase with generous tracking; body copy stays between 14–16px with muted contrast.

### Brand Essence

The career operating system for students who want a clear next step, not another disconnected list of resources. **Focused, optimistic, intelligent.**

### Brand Voice

Headlines are concise and momentum-oriented. CTAs use clear verbs and avoid hype.

- “Make your next move count.”
- “See the smallest step that compounds.”

### Wordmark & Logo

A compact orbital “C” formed from two offset gradient arcs, paired with the `career os` wordmark in lowercase. The mark suggests an evolving career path rather than a static destination.

### Signature Brand Color

**Signal coral** — `#ff6b57`, a warm coral-orange that bridges possibility (pink) and action (orange) and appears on primary momentum cues.

## Build workflow

1. Replace the starter example page with the shell and route-aware module foundations.
2. Apply the dark visual system and responsive layout tokens.
3. Add the route manifest and update document metadata.
4. Run TypeScript checks and a production build.
5. Start the declared managed dev process and verify the route manifest and HTTP response.
6. Commit the Phase 1 deliverable to the project’s canonical `main` branch.
