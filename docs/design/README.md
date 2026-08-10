# Design reference

This folder holds the source-of-truth design material for the blog's
warm-paper / ink / Swiss-grid redesign.

## `wireframes.html`

The single-file reference used to build the current front-end. Open it in a
browser to see all six screens rendered:

1. **Home** — intro row (portrait + serif headline), filter row, one featured
   post + a two-up grid, newsletter strip.
2. **Article** — meta stack + sticky "On this page" TOC rail in the 180px
   label column, serif H1, standfirst, 21:9 hero, body blocks, tags, author
   block, related posts.
3. **Archive / Tag** — same grid with the `?tag=` filter state (`#category`
   heading, active chip, "other tags" counts).
4. **Search** — full-screen overlay with tag shortcuts, live `<mark>` results.
5. **About** — portrait + serif headline, hairline-separated labelled sections,
   image row, "Elsewhere" links.
6. **Mobile** — the single-column collapse of the above (< 1024px).

Treat this file as the visual contract. When you change a view, check it still
reads like these screens.

## Design system (authoritative tokens)

Defined in code at `Blog/tailwind.config.js` and `Blog/Styles/input.css` — this
is the human-readable summary.

**Color**

| Token | Value | Use |
|-------|-------|-----|
| `paper` | `#faf7f2` | page + body background |
| `ink` | `#1c1a17` | primary text, 2px structural rules |
| `bodyink` | `#2e2b27` | long-form body copy |
| `muted` | `#5d5851` | secondary text, excerpts |
| `label` | `#8d867c` | uppercase mono labels |
| `navmuted` | `#6d6760` | inactive nav |
| `hairline` | `#ddd6ca` | 1px rules, borders |
| `accent` | `oklch(0.55 0.13 65)` | links, active states, progress bar |
| `highlight` | `oklch(0.9 0.09 85)` | `<mark>` search highlight |
| `authorbg` | `#f4f0e8` | author bio block |
| code surface | `#1c1a17` bg / `#e8e3da` text | code blocks |

**Type**

- **Source Serif 4** — headlines, always sentence case (never uppercase a
  headline).
- **IBM Plex Sans** — body copy and UI.
- **IBM Plex Mono** — labels, meta, code; uppercase, ~11px, `letter-spacing:.1em`.

**Layout & rules**

- 180px label column + `1fr` content on a `max-width:1080px` grid, `gap:32px`;
  collapses to one column below 1024px.
- **Only two rule weights**: 2px ink (structural) and 1px hairline (everything
  else).
- **No shadows, no border-radius, no gradients.** Accent is used sparingly.

For writing articles that fit this system, use the `write-blog-article`
Claude skill (installed via the Claude app, not stored in this repo).
