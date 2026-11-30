# Slide Integration Analysis - Complete Summary

## Overview

Your edgars-slidebook project currently showcases **data visualizations** with **multi-language code variants** (R, Python, JavaScript). You want to add the ability to embed **external HTML slide presentations** (like your slidesGit example) using the same story infrastructure.

---

## How Visualizations Are Currently Loaded

### 1. **File Organization**
```
src/stories/
└── charts/
    └── alluvial/
        ├── story.md           ← Frontmatter + variant definitions
        ├── plot01.R           ← R code (reference)
        ├── plot01-r.svg       ← Generated R output
        ├── plot01.py          ← Python code
        ├── plot01-py.svg      ← Generated Python output
        └── plot01.jsx         ← Optional live React component
```

### 2. **Vite Glob Loading** (src/stories/index.ts)
Vite's import.meta.glob automatically discovers and loads all files:

```typescript
// 1. Load markdown as raw text
const markdownModules = import.meta.glob("./**/story.md", {
  eager: true,
  query: "?raw"  // Raw text, not evaluated
})

// 2. Load images as base64 inline (for Module Federation cross-origin safety)
const imageModules = import.meta.glob("./**/*.{png,jpg,svg}", {
  eager: true,
  query: "?inline"  // Embeds as data URI
})

// 3. Load code as raw text (displayed as code snippets)
const codeModules = import.meta.glob("./**/*.{R,py,js,jsx}", {
  eager: true,
  query: "?raw"
})

// 4. Load JSX components (live previews)
const plotModules = import.meta.glob("./**/*.jsx", {
  eager: true,
  import: "default"
})
```

**Why base64 inline images?** When this app runs as a Module Federation MFE in another host app, relative asset URLs would resolve against the wrong base path. Embedding images as base64 data URIs ensures they work from any origin.

### 3. **Markdown Parsing** (parseMarkdownStory.ts)
```
story.md
  ↓
1. Extract frontmatter (YAML):
   - id: "charts/alluvial"
   - title: "Alluvial"
   - category: "Charts"
   - description: "..."
   
   ↓
   
2. Split body on "## Variant" headers:
   - Basic
   - Advanced
   - etc.
   
   ↓
   
3. For each variant:
   - Extract code blocks (```r, ```py, ```js)
   - Find code references (!r(file.R)) or inline code
   - Match with previews (![](image) or !plot(component.jsx))
   - Create StoryImplementation[] with language + code + preview
```

### 4. **Rendering** (App.tsx)
```jsx
<section className="preview">
  {Plot ? (
    <div><Plot /></div>              // If JSX component: render it
  ) : (
    <img src={implementation.image} /> // If image: embed base64 data URI
  )}
</section>

<CodeSnippet implementation={implementation} /> // Show code with syntax highlight
```

---

## How to Add Slide Support (Recommended Approach)

### **Strategy: Extend Story System (Option A - Recommended)**

Reuse the existing story infrastructure by adding a new frontmatter field `slideUrl`:

#### Step 1: Minimal Type Change
```typescript
// src/stories/types.ts
export type Story = {
  id: string
  title: string
  category: string
  description?: string
  slideUrl?: string  // ← NEW: for embedded slides
  variants?: StoryVariant[]  // Keep for code stories
}
```

#### Step 2: Parser Enhancement
```typescript
// src/stories/parseMarkdownStory.ts

// Extract slideUrl from frontmatter (already works with current regex)
function parseFrontmatter(text: string): Partial<MarkdownFrontmatter> {
  // Current code handles any key: value pair
  // slideUrl will be extracted automatically
}

// Early return for slide stories
export function parseMarkdownStory(
  content: string,
  imagePath: ...,
  codePath: ...,
  plotPath: ...,
): Story | null {
  const frontmatter = parseFrontmatter(frontmatterText)
  
  // NEW: Check for slideUrl first
  if (frontmatter.slideUrl) {
    return {
      id: frontmatter.id,
      title: frontmatter.title,
      category: frontmatter.category,
      description: frontmatter.description,
      slideUrl: frontmatter.slideUrl,
      // No variants needed for slide stories
    }
  }
  
  // Existing code variant parsing...
  // (unchanged if no slideUrl)
}
```

#### Step 3: UI Rendering
```typescript
// src/App.tsx - Add conditional rendering

function AppContent() {
  // ... existing state/setup ...
  
  if (story?.slideUrl) {
    // NEW: Slide view
    return (
      <div className="app">
        <aside className="sidebar">
          {/* Reuse existing sidebar */}
        </aside>
        <main className="content">
          <header>
            {/* Title, description, etc. */}
          </header>
          <section className="slide-container">
            <iframe
              src={story.slideUrl}
              className="embedded-slides"
              title={story.title}
              allow="fullscreen"
            />
          </section>
          <footer>
            <a href={story.slideUrl} target="_blank">
              Open slides in new tab ↗
            </a>
          </footer>
        </main>
      </div>
    )
  }
  
  // Existing code view (unchanged)
  // ... CodeSnippet, Plot, Language toggle ...
}
```

#### Step 4: CSS Styling
```css
.slide-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 2rem 0;
}

.embedded-slides {
  width: 100%;
  height: 600px;
  min-height: 400px;
  border: 1px solid var(--mfe-template-border, #ddd);
  border-radius: 0.5rem;
  background: white;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

@media (max-width: 768px) {
  .embedded-slides {
    height: 400px;
  }
}
```

#### Step 5: Create First Slide Story
```markdown
# src/stories/slideshows/git/story.md

---
id: slideshows/git-intro
title: Git Introduction
category: Slideshows
slideUrl: https://edgar-treischl.github.io/slidesGit/
description: A gentle Git introduction for R users. Learn version control, GitHub workflows, and collaboration.
---

## Presentation

Navigate using arrow keys or slide controls. Topics: Git basics, GitHub, branching, PRs, collaboration.
```

---

## Why This Approach?

| Benefit | Explanation |
|---------|-------------|
| **Minimal changes** | No new files/systems needed; extends existing types |
| **Reuses routing** | Hash router already handles new story IDs |
| **Sidebar integration** | New "Slideshows" category appears automatically |
| **Responsive** | Existing layout adapts to new content type |
| **Cross-origin safe** | Iframes handle CORS natively (images needed base64) |
| **No code duplication** | Navigation, search, categories reused |
| **Backward compatible** | Old code stories work unchanged |
| **Low risk** | Conditional rendering doesn't break existing code |

---

## Comparison: Before vs After

### Before (Code Stories Only)
```
Sidebar
├── Charts
│   ├── Scatter Plot [code + image]
│   └── Alluvial [code + images]
└── Misc
    └── Fun [code + images]

Each story:
- Multiple language variants (R/Py/JS)
- Preview + Code snippet
- Language toggle button
```

### After (Code + Slide Stories)
```
Sidebar
├── Charts
│   ├── Scatter Plot [code + image]
│   └── Alluvial [code + images]
├── Slideshows [NEW]
│   ├── Git Introduction [embedded iframe]
│   ├── Python Basics [embedded iframe]
│   └── Data Science 101 [embedded iframe]
└── Misc
    └── Fun [code + images]

Code story: Same as before
Slide story: Iframe + "Open in new tab" link
```

---

## File Structure Comparison

### Code-Based Story
```
src/stories/charts/scatter/
├── story.md        (20-30 lines)
│   ---
│   id: charts/scatter
│   title: Scatter Plot
│   category: Charts
│   description: ...
│   ---
│   ## Basic
│   ```r
│   !r(basic.R)
│   ```
│   ![](./basic-r.svg)
│   ...
├── basic.R         (20-100 lines)
├── basic-r.svg     (10-50 KB generated)
├── basic.py        (20-100 lines)
└── basic-py.svg    (10-50 KB generated)
```

### Slide Story (New)
```
src/stories/slideshows/git/
└── story.md        (10-15 lines)
    ---
    id: slideshows/git
    title: Git Introduction
    category: Slideshows
    slideUrl: https://edgar-treischl.github.io/slidesGit/
    description: ...
    ---
    
    ## Presentation
    Navigate using arrow keys...
```

**Key difference:** Slide stories are super lightweight—just frontmatter + URL.

---

## Module Federation Considerations

### Current Setup (Images)
- Vite inlines images as base64 data URIs
- Works in host app because URL is embedded in JS bundle
- When consumed as MFE: image references don't break

### New Approach (Slides)
- Iframe src is a string URL
- Iframe works cross-origin natively (browser security model)
- When consumed as MFE: iframe loads from provided URL
- **Recommendation:** Always use absolute URLs in `slideUrl`:
  ```yaml
  slideUrl: https://edgar-treischl.github.io/slidesGit/  ✓
  slideUrl: /slides/git  ✗ (relative path breaks in MFE)
  ```

---

## Implementation Timeline

### Quick Start (1 hour)
1. Update `src/stories/types.ts` → add `slideUrl?: string`
2. Update parser to check for `slideUrl` → early return
3. Update `App.tsx` → add conditional rendering for slides
4. Add CSS for `.slide-container` and `.embedded-slides`
5. Create test file: `src/stories/slideshows/git/story.md`
6. Test: `yarn dev`, navigate to new story, verify iframe loads

### Full Implementation (2-3 hours)
1. Quick start steps above
2. Test responsive behavior (mobile/tablet)
3. Update parser tests if adding coverage for slide stories
4. Create 2-3 more slide story examples
5. Verify build: `yarn build`
6. Full test suite: `yarn lint`, `yarn test`

---

## Next Steps

1. **Review this plan** - Does the approach match your vision?
2. **Ask clarifications** - Should slides have descriptions? Can they have variants?
3. **Decide on scope** - Start with just slidesGit, or add multiple slides upfront?
4. **Implement** - Use the code snippets and checklist provided
5. **Test & iterate** - Verify responsive, Module Federation compatible, etc.

---

## Questions Answered

**Q: Where do the slides live?**
A: Externally (e.g., https://edgar-treischl.github.io/slidesGit/). Your app embeds them via iframe.

**Q: Can I mix code and slides in one story?**
A: Currently, no—a story is either code-based (variants) or slide-based (slideUrl). Future enhancement could combine both.

**Q: Will the sidebar get too long?**
A: No—categories group them. Just use good category names (e.g., "Slideshows", "Tutorials").

**Q: Does this work with Module Federation?**
A: Yes—iframes are cross-origin safe. Just ensure slideUrl is absolute.

**Q: Can I pre-load slide thumbnails?**
A: Future enhancement—would add screenshot capture on each slide's index page.

**Q: What if the slide URL goes down?**
A: User sees an empty iframe. Add error handling (optional): check iframe load event.

