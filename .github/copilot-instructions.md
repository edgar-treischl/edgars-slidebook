# Copilot Instructions for edgars-slidebook

## Project Overview

Edgar's Slidebook is a React-TypeScript web application that showcases data visualization stories and can embed external slide presentations. It uses **Module Federation** to serve as a micro-frontend (MFE) that can be consumed by other applications. The core functionality involves:
1. Parsing markdown-based story definitions with multi-language support (R, Python, JavaScript/JSX)
2. Embedding external HTML slide presentations (e.g., Reveal.js slides) alongside visualization stories

**Key Technologies:**
- React 19 + React Router 7 for navigation
- TypeScript with strict type checking
- Vite for bundling with Module Federation plugin
- Yarn for package management
- Node.js built-in test runner (no Jest/Vitest)
- ESLint with TypeScript/React rules

## Commands

### Development
```bash
yarn dev          # Start dev server on port 5174
yarn build        # Compile TypeScript + build with Vite
yarn lint         # Run ESLint (all .ts/.tsx files)
yarn test         # Run Node.js test suite
yarn preview      # Preview production build locally
```

## High-Level Architecture

### Module Federation Setup
- The app exposes `./App` as a remote entry point via `remoteEntry.js`
- Build process moves `dist/assets/remoteEntry.js` → `dist/remoteEntry.js` for host app consumption
- Shared dependencies: React, React DOM, React Router DOM
- **Vite base path:** `/edgars-slidebook/` (required for GitHub Pages deployment)

### Story System
Stories are **markdown files** (`src/stories/**/story.md`) with YAML frontmatter + variant sections:

```markdown
---
id: charts/example
title: Example Chart
category: Charts
description: Short description
link: https://example.com/slides  # Optional: external slide presentation
---

## Variant Name

Variant description (optional).

```r
!r(filename.R)
```
![](./filename.svg)

```python
!py(filename.py)
```
![](./filename.png)

```js
// inline code or !js(filename.js)
```
!plot(filename.jsx)
```
```

**Frontmatter Fields:**
- `id` (required): Unique identifier used in routing (e.g., `charts/example` → `/#/charts/example`)
- `title` (required): Display title
- `category` (required): Grouping in sidebar navigation
- `description` (optional): Story description shown in UI
- `link` (optional): External URL to slide presentation (e.g., Reveal.js slides) for embedding or external linking

**Key Rules:**
1. Each `##` section is a separate variant with its own implementations
2. Each language (r, python/py, javascript/js, jsx) must have its own code block + preview
3. Previews: `![](path)` for images, `!plot(filename.jsx)` for JSX components
4. JSX plots are React components with default exports bundled in the app
5. R/Python code/images are pre-generated; not executed in browser
6. Code references: `!r(file.R)`, `!py(file.py)`, `!js(file.js)`, `!jsx(file.jsx)` load from files in the same directory
7. The `link` field can reference external slide presentations (future implementation: embed or link in UI)

### File Glob Loading
- Markdown stories: `import.meta.glob("./**/story.md", { eager: true, query: "?raw" })`
- Images: `import.meta.glob("./**/*.{png,jpg,jpeg,gif,svg}", { eager: true, query: "?inline" })` → base64 inlined
- Code files: `import.meta.glob("./**/*.{R,py,js,jsx}", { eager: true, query: "?raw" })`
- Plot components: `import.meta.glob("./**/*.jsx", { eager: true, import: "default" })`

**Why inline images?** When consumed as an MFE via Module Federation, asset URLs must resolve against the remote's base, not the host's. Base64 inlining ensures references stay valid cross-origin.

### Type System
- Core types in `src/stories/types.ts`: `Story`, `StoryVariant`, `StoryImplementation`, `StoryLanguage`
- Language support: `"r" | "python" | "javascript"`
- Syntax highlight keys: `"r"` → R, `"python"` → Python, `"js"` → JavaScript, `"jsx"` → JSX

## Key Conventions

### CSS Architecture (MFE-Safe Scoping)
- **CSS Custom Properties:** Prefixed with `--mfe-template-*` to avoid host-app collisions
- **Class Names:** BEM-style with `.mfe-template` block prefix (e.g., `.mfe-template__center`, `.mfe-template__docs`)
- **Box Sizing:** Scoped to `.mfe-template` block only
- **Transitions:** Consistent `0.15s ease` across all properties

### Markdown Parsing
- `src/stories/parseMarkdownStory.ts` handles YAML frontmatter extraction + variant parsing
- Respects code blocks: H2 splits (`## `) only outside triple-backtick fences
- Returns `null` if parsing fails; logged via console.warn
- Code block detection via `import.meta.glob` path conventions (e.g., `!r()`, `!py()`)

### Code Highlighting
- `src/highlight.ts` uses Shiki for syntax highlighting
- Languages mapped: "r" → "r", "python" → "python", "js"/"jsx" → "javascript"
- Highlighting is async; UI handles loading/error states gracefully

### Routing
- Hash-based routing via React Router (`HashRouter`)
- Story IDs map to routes: `charts/example` → `#/charts/example`
- `ScrollToTop` component ensures navigation resets scroll position

### Testing
- **Test runner:** `node --test tests/*.test.mjs` (Node.js built-in)
- **Transpilation:** Tests use TypeScript inline transpilation via `ts.transpileModule()` with ES2023 target
- **Test files:** `*.test.mjs` only
- Story parser tested extensively; focus on:
  - Frontmatter extraction
  - Variant splitting on H2 headers
  - Code block + preview pairing
  - Multi-language variant handling

## TypeScript Configuration

- **Main:** `tsconfig.json` (references `tsconfig.app.json` and `tsconfig.node.json`)
- **App config:** `tsconfig.app.json` - React, JSX, ES2020+ target
- **Build tools:** `tsconfig.node.json` - Vite, ESLint configs

## GitHub Actions Deployment

- **Trigger:** Push to `main` branch
- **Process:**
  1. Node 22 + Yarn (cached)
  2. `yarn install --frozen-lockfile`
  3. `yarn build` (TypeScript compile + Vite build)
  4. Upload `dist/` to GitHub Pages
- **Deployment:** GitHub Pages with auto-generated URL
- **Permissions:** Read contents, write pages, write ID token

## Important Notes for Future Development

1. **Story Structure:** Always validate story markdown has frontmatter + H2 variants. The parser warns but doesn't fail fast.
2. **Image Inlining:** Keep images in story directories; don't reference cross-directory to prevent glob loading issues.
3. **React 19:** Uses latest React version; check breaking changes if updating hooks/component patterns.
4. **Module Federation:** Test remote entry (`remoteEntry.js`) in host apps; shared dependencies may cause version conflicts.
5. **Build Output:** Ensure `dist/remoteEntry.js` exists after build (the custom plugin should handle this, but monitor CI logs).
6. **CSS Scoping:** Never use global IDs or unscoped custom properties; always prefix with `--mfe-template-`.
