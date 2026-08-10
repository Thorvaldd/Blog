---
name: write-blog-article
description: >-
  Draft and structure blog articles for this Umbraco blog so they match the
  warm-paper / ink / Swiss-grid design and map cleanly onto the site's content
  model. Use this whenever the user wants to write, draft, outline, or edit a
  blog post / article for this site — including technical write-ups about this
  codebase, post-mortems, or tutorials — even if they don't say the word
  "skill". Trigger on "write an article", "draft a blog post", "turn this into a
  post", "write up how X works", or any request to produce publishable prose for
  the blog. It knows the article fields (title, standfirst, category, read time,
  hero/card image, related posts, author) and the body block types
  (rich text, image, code block, divider) so the draft is ready to paste into
  the backoffice block-by-block.
---

# Write a blog article

This blog is a personal, warm, editorial site — think a well-set print essay,
not a marketing page. Your job with this skill is to turn a topic (an idea, a
rough note, or "explain how this part of the code works") into a finished draft
that (a) reads in the site's voice and (b) is already broken into the exact
pieces the author will paste into Umbraco. Getting the *structure* right is half
the value: if the author has to re-architect the piece to fit the fields and
blocks, the draft failed.

## Before you draft

Read the two reference files — they are short and they are the contract:

- `references/design-voice.md` — the tone, the typographic rules that shape how
  copy should read (sentence-case serif headlines, mono labels), and what to
  avoid.
- `references/content-model.md` — the article fields and the body block types,
  with the exact property aliases. This is how the draft maps to the backoffice.

For a **technical article about this codebase**, also skim the relevant source
before writing — don't paraphrase from memory. The design tokens live in
`Blog/tailwind.config.js` and `Blog/Styles/input.css`; the article rendering and
components are in `Blog/Views/article.cshtml` and
`Blog/Views/Shared/ArticleComponents/`; content types are under
`Blog/uSync/v15/ContentTypes/`. Quote real names, real file paths, real code.
Accuracy is the whole point of a technical post; a confident wrong detail is
worse than omitting it.

For the visual contract, `docs/design/wireframes.html` shows the article screen
you're writing for.

## Output format

Produce the draft as a set of clearly labelled fields followed by the body
broken into ordered blocks, so it can be entered into Umbraco directly. Use this
shape:

```
TITLE: <sentence-case serif headline, one line>
CATEGORY: <single word/short phrase, e.g. Postmortem, Notes, Umbraco>
STANDFIRST (description): <1–2 sentence summary; this is the 20px intro under
  the title and the card/SEO description — make it earn the click>
READ TIME: <integer minutes>
HERO IMAGE: <suggested subject, or "none">
CARD IMAGE: <suggested subject, or "reuse hero">

BODY:
[Rich text] <prose>
[Code block: <language>] <code>
[Image: <caption>] <what the image should show>
[Divider]
[Rich text] <prose>
...

RELATED: <2 suggested existing posts, or "author picks">
```

Only emit the fields that apply. Map every body block to a real block type from
`references/content-model.md` — don't invent block types, and don't dump a wall
of markdown that ignores the block structure. A short article is often just a
few `[Rich text]` blocks; that's fine.

## How to write the body

- **Open with the point, not a warm-up.** The standfirst already set context;
  the first rich-text block should get moving. Sentence-case section headings
  inside rich text act as the on-page TOC (the article view builds "On this
  page" from them), so make headings real, scannable signposts.
- **One idea per block.** Blocks are the seams where images, code, and dividers
  slot in. Break prose where a reader would naturally pause.
- **Code blocks are for code**, with the language set so highlighting and the
  language label render. Keep lines from wrapping — prefer shorter lines; the
  code surface scrolls horizontally rather than wrapping.
- **Images earn their place.** Every image gets a caption (it renders in mono
  under the image). If an image only decorates, cut it — this design is spare on
  purpose.
- **Dividers separate movements**, not paragraphs. Use them rarely.
- **Body copy is 18px serif-adjacent prose at a calm pace.** Vary sentence
  length. No hype, no exclamation marks stacked up, no "in today's fast-paced
  world". Write like you're explaining something to a smart friend.

## Voice checklist (quick pass before you hand it over)

- Headline reads as a sentence, not a Title Case Banner.
- Standfirst says what the reader gets, concretely.
- Category is one honest word, not a keyword salad.
- Every claim in a technical post is backed by a real file/name/behavior.
- No filler intro paragraph; no summary that just restates the standfirst.
- The block breakdown is genuinely enterable in the backoffice as written.

When the author asks for changes, prefer tightening over padding — the house
style is lean.
