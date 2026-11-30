# Data Flow: Code Stories vs Slide Stories

## Current Flow: Code-Based Stories

```
story.md (Markdown File)
├─ Frontmatter: id, title, category, description
└─ Body: ## Variant sections
   ├─ Description text
   └─ Code blocks + previews

        ↓

src/stories/index.ts (Vite Glob Loading)
├─ Loads story.md as raw text
├─ Loads *.svg as base64 inline
├─ Loads *.R/.py/.js as raw text
└─ Loads *.jsx as React components

        ↓

parseMarkdownStory(content, imagePath, codePath, plotPath)
├─ Parse frontmatter → {id, title, category, description}
├─ Split body on ## headers → Variant[]
└─ For each variant:
   ├─ Extract language (r, python, javascript)
   ├─ Extract code (from file or inline)
   └─ Match with preview (image or Plot component)
      → StoryImplementation {language, code, image|Plot}

        ↓

Story Object
{
  id: "charts/scatter",
  title: "Scatter Plot",
  category: "Charts",
  description: "...",
  variants: [
    {
      id: "basic",
      title: "Basic",
      implementations: [
        {language: "r", code: "...", image: "data:image/svg+xml;base64,..."},
        {language: "python", code: "...", image: "data:image/svg+xml;base64,..."},
      ]
    }
  ]
}

        ↓

App.tsx Rendering
├─ State: selected language (r|python|javascript)
├─ Render: CodeSnippet component (shows code with syntax highlighting)
├─ Render: Preview section
│  ├─ If Plot: <Plot />
│  └─ If image: <img src={image} />
└─ Render: Language toggle buttons (R / Py / JS)

        ↓

Browser Display
┌──────────────────────────────────────┐
│ [R] [Py] [JS]  ← Language toggle     │
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │  Plot Preview / Image            │ │
│ └──────────────────────────────────┘ │
├──────────────────────────────────────┤
│ Code Snippet                         │
│ ┌──────────────────────────────────┐ │
│ │  library(ggplot2)                │ │
│ │  ggplot(mtcars, aes(wt, mpg)) +  │ │ [Copy]
│ │    geom_point()                  │ │
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘
```

---

## New Flow: Slide Stories (Proposed)

```
story.md (Markdown File)
├─ Frontmatter:
│  ├─ id, title, category, description
│  ├─ slideUrl: "https://..." ← NEW
│  └─ slideType: "reveal|xaringan|quarto" ← OPTIONAL
└─ Body: Description text (optional)
   (No code blocks needed)

        ↓

src/stories/index.ts (Vite Glob Loading)
├─ Same glob for story.md as before
├─ No image/code/jsx loading needed for slides
└─ Returns raw markdown text

        ↓

parseMarkdownStory(content, imagePath, codePath, plotPath)
├─ Parse frontmatter → {id, title, category, description, slideUrl}
├─ Check if slideUrl exists
│  ├─ YES: return early with slide story (no variant parsing)
│  └─ NO: continue with existing variant parsing logic
└─ For slides:
   return {
     id: "slideshows/git",
     title: "Git Introduction",
     category: "Slideshows",
     description: "...",
     slideUrl: "https://edgar-treischl.github.io/slidesGit/"
     // ⚠️ No variants needed
   }

        ↓

Story Object (Variant A: Pure Slide)
{
  id: "slideshows/git",
  title: "Git Introduction",
  category: "Slideshows",
  description: "...",
  slideUrl: "https://edgar-treischl.github.io/slidesGit/"
  // variants?: undefined (optional)
}

OPTIONAL - Story Object (Variant B: Hybrid)
{
  id: "stats/bayesian",
  title: "Bayesian Statistics",
  category: "Statistics",
  description: "...",
  slideUrl: "https://example.com/bayesian-slides",
  variants: [
    // Could have code examples alongside slides
    // (future enhancement)
  ]
}

        ↓

App.tsx Rendering
├─ Check: if (story?.slideUrl)
│  ├─ YES: Render slide view (iframe)
│  └─ NO: Render code view (existing logic)
│
├─ Slide View:
│  ├─ Render: Sidebar (same)
│  ├─ Render: Header (title, description)
│  ├─ Render: Iframe container
│  │  └─ <iframe src={story.slideUrl} />
│  └─ Render: Footer with "Open in new tab" link
│
└─ Code View: (unchanged)
   ├─ Language toggle
   ├─ Preview
   └─ Code snippet

        ↓

Browser Display (Slide View)
┌──────────────────────────────────────┐
│ Slideshows / Git Introduction        │ ← Breadcrumb
│                                      │
│ Git(Hub) Introduction                │ ← Title
│ A gentle intro to version control... │ ← Description
│                                      │
│ ┌──────────────────────────────────┐ │
│ │                                  │ │
│ │  [Embedded Slides via iframe]    │ │
│ │                                  │ │
│ │  Slides controlled by user       │ │
│ │  (arrow keys, slide controls)    │ │
│ │                                  │ │
│ └──────────────────────────────────┘ │
│                                      │
│ [Open slides in new tab ↗]           │ ← Footer link
└──────────────────────────────────────┘
```

---

## Side-by-Side: Content Structure

### Code Story
```
📁 src/stories/charts/scatter/
├── story.md           (10-20 lines of frontmatter + variants)
├── plot01.R           (10-50 lines of R code)
├── plot01.svg         (Generated plot image)
├── plot01.py          (Python equivalent)
├── plot01-py.svg      (Generated Python plot)
└── plot01.jsx         (Optional live React component)
```

### Slide Story
```
📁 src/stories/slideshows/git/
└── story.md           (5-10 lines: frontmatter only)
                       (No code files, no images needed)
                       (Slides hosted externally)
```

---

## Key Differences Summary

| Aspect | Code Story | Slide Story |
|--------|-----------|------------|
| **Frontmatter** | id, title, category, description | id, title, category, description, **slideUrl** |
| **Body Content** | Multiple `## Variant` sections | Simple description text |
| **Code Files** | Required (.R, .py, .js, .jsx) | Not needed |
| **Image Files** | Required (pre-generated plots) | Not needed |
| **Variants** | Multiple (each with R/Py/JS versions) | None (or optional for hybrid) |
| **Rendering** | CodeSnippet + Plot/Image | Iframe embed |
| **User Interaction** | Language toggle + Copy code button | Slide controls (native to iframe) |
| **Data Size** | Medium (images inlined as base64) | Minimal (just URL) |
| **External Dependencies** | None (assets in repo) | Yes (URL must be accessible) |
| **Module Federation** | Base64 images stay valid cross-origin | Iframe works cross-origin natively |

---

## Parser Logic Decision Tree

```
START: parseMarkdownStory()
│
├─ Parse frontmatter
│  │
│  ├─ Check required fields: id, title, category
│  │
│  └─ Check optional field: slideUrl
│     │
│     ├─ IF slideUrl exists:
│     │  │
│     │  └─ RETURN {id, title, category, description, slideUrl}
│     │     ✓ Short path, no variant parsing
│     │     ✓ Set variants: undefined or []
│     │
│     └─ IF slideUrl NOT present:
│        │
│        ├─ Split body on "## " headers
│        │
│        ├─ For each section:
│        │  ├─ Extract code blocks (r, python, js)
│        │  ├─ Pair with previews (images or Plot)
│        │  └─ Create StoryImplementation[]
│        │
│        └─ RETURN {id, title, category, description, variants: StoryVariant[]}
│           ✓ Full parsing (existing logic)
│
└─ END
```

---

## Example Markdown Files

### Code Story (Current)
```markdown
---
id: charts/scatter
title: Scatter Plot
category: Charts
description: Basic scatter plot visualization
---

## Basic

Scatter plot with default styling.

```r
!r(basic.R)
```
![](./basic-r.svg)

```python
!py(basic.py)
```
![](./basic-py.svg)

## Colored

Colored by category.

```r
!r(colored.R)
```
![](./colored-r.svg)
```

### Slide Story (Proposed)
```markdown
---
id: slideshows/git
title: Git Introduction
category: Slideshows
slideUrl: https://edgar-treischl.github.io/slidesGit/
description: A gentle Git introduction for R users
---

## Presentation

Navigate through slides using arrow keys. Topics covered: Git basics, GitHub workflows, branching, and collaboration.
```

