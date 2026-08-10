# Content model

How an article maps onto Umbraco. Property aliases are exact — they're what you
see in `Blog/uSync/v15/ContentTypes/` and what the Razor views read. The draft
you produce should line up field-for-field and block-for-block with this.

## The article document type (`articlesItem`, via `articleBase`)

| Field | Alias | What to write |
|-------|-------|---------------|
| Title | `title` | Sentence-case serif headline. One line. |
| Standfirst | `description` | 1–2 sentences. Shown as the 20px intro under the H1, and reused as the card blurb + SEO/OG description. Make it concrete. |
| Category | `category` | Single word/short phrase (the accent-colored label). |
| Read time | `readTime` | Integer minutes. |
| Hero image | `heroImage` | 21:9 image at the top of the article. Optional. |
| Card image | `cardImage` | 16:10 image on listing cards. Often the same subject as hero. Optional. |
| Body | `content` | The **block grid** — see block types below. This is the article. |
| Related articles | `relatedArticles` | Picks shown as a two-up "Read also" grid. |

Author info comes from a shared composition (`authorName`, `authorRole`,
`authorBio`, `authorPhoto`) and renders in the bordered author block. You
usually don't set these per-article.

## Body block types (the `content` block grid)

These are the only blocks. Map every body element to one of them.

| Block | Content type | Property alias | Notes |
|-------|--------------|----------------|-------|
| **Rich text** | `richTextContent` | `text` | Prose. Headings inside it become the "On this page" TOC. The default block. |
| **Image** | `imageContent` | `image` (media) + `title` (caption) | Always give a caption — it renders in mono under the image. |
| **Code block** | `codeBlockContent` | `content` (the code) | Settings carry the language: `languageName`, `languageTheme`. Set the language so highlighting + the language label render. |
| **Divider** | `dividerContent` | — | A hairline rule between sections. Use sparingly. |

## Draft → backoffice, in practice

1. Create the article node under the articles section, set `title`,
   `description`, `category`, `readTime`, and the images.
2. In the `content` block grid, add blocks in order, one per `[...]` line in the
   draft: paste rich text, set code + language on code blocks, pick media +
   caption on images.
3. Set `relatedArticles`, then **Save and publish**.

The rendering that consumes all of this: `Blog/Views/article.cshtml` and the
per-block partials in `Blog/Views/Shared/ArticleComponents/`. If a draft ever
needs a capability these blocks don't have, that's a signal to add a block type
in code — flag it rather than forcing the content into the wrong block.
