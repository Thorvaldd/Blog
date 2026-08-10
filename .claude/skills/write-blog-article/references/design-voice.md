# Design voice

The tone the prose has to sit inside. Full token/layout details are in
`docs/design/README.md`; this file is about how those choices shape *writing*.

## Feel

Warm paper, black ink, one restrained accent. It reads like a carefully set
print essay: generous whitespace, hairline rules, no ornament. The writing
should match that restraint — confident, unhurried, specific. No hype, no
growth-hacky urgency, no emoji in body copy.

## What the typography implies for copy

- **Headlines are Source Serif 4, sentence case.** Never Title Case, never
  UPPERCASE. Write a headline you could say out loud as a sentence.
  - Good: `Why the SQLite database wouldn't open in Docker`
  - Bad: `How To Fix SQLite Database Errors In Docker (2026 Guide)`
- **Labels are IBM Plex Mono, uppercase, tiny, letter-spaced.** These are the
  category word, the read-time, the "On this page" ticks. They're *labels*, so
  keep them to a word or two. The prose never uppercases for emphasis.
- **Body is IBM Plex Sans, 18px, calm line-height.** Long-form ink `#2e2b27`.
  Vary sentence length; let it breathe.
- **Accent (`oklch(0.55 0.13 65)`) is used sparingly** — the category word, a
  link, the active TOC tick, the progress bar. Don't write copy that leans on
  emphasis; the design gives you almost none, on purpose.

## Section headings = the table of contents

`article.cshtml` builds the sticky "On this page" rail from the headings inside
the body. So headings aren't decoration — they're navigation. Write them as
short, honest signposts a reader would scan to find their spot. Sentence case,
like the H1.

## Things to avoid

- Filler intros ("In this article we'll explore…"). The standfirst already did
  that job; open with the actual first point.
- Restating the standfirst as a conclusion.
- Keyword-stuffed titles/categories.
- Walls of text with no block breaks — the block structure is where images and
  code live, and the reader needs the seams.
- Marketing voice. This is a personal blog; write like a person.
