# Dash-Shell Template

Create a react-ts project with:

```
yarn create vite app3 --template react-ts
```

Install via:

```
yarn install
```

Update `vite.conig.ts` and use GitHub Actions to deploy. A corresponding workflow is included in the repository.

## Slide stories

Each story is a single markdown file at `src/stories/**/story.md` with
frontmatter plus optional free-form content:

```markdown
---
id: slideshows/example
title: Example Slides
category: Slideshows
slideUrl: https://example.com/slides
preview: preview.png
description: Optional short description shown under the title.
---

Any additional markdown content about the presentation (shown below the
slide preview). Supports paragraphs, `**bold**`, `*italic*`, `` `code` ``,
`[links](url)`, and `- bullet` lists.
```

- `id`, `title`, `category`, and `slideUrl` are required.
- `preview` (optional) names an image file in the same directory, inlined as
  the slide preview and landing-page thumbnail. Without it, the story embeds
  `slideUrl` directly in an iframe.
- `description` (optional) is a short teaser shown under the page title.

Run `yarn test` for story parser and asset-resolution checks.

## CSS

Global shell, sidebar, and landing-page gallery styles live in `src/index.css`.
Story-detail (slide preview/footer) styles live in `src/App.css`. Both use
plain class names and hex colors — no CSS custom properties or BEM-scoped
`.mfe-template__*` namespacing are currently in use.