# Slide Integration Approach for edgars-slidebook

## Current Visualization Flow (Working Model)

### 1. Story File Structure
```
src/stories/charts/alluvial/
├── story.md           (frontmatter + markdown)
├── plot01.R           (source code)
├── plot01-r.svg       (pre-generated output)
├── plot01.py
├── plot01-py.svg
└── plot01.jsx         (React component for live preview)
```

### 2. Vite Glob Loading (src/stories/index.ts)
- **Markdown**: `import.meta.glob("./**/story.md", { eager: true, query: "?raw" })`
  - Loads raw markdown text into memory
- **Images**: `import.meta.glob("./**/*.svg", { eager: true, query: "?inline" })`
  - Base64 inlines images for Module Federation compatibility
- **Code**: `import.meta.glob("./**/*.R", { eager: true, query: "?raw" })`
  - Loads raw code text
- **JSX Components**: `import.meta.glob("./**/*.jsx", { eager: true, import: "default" })`
  - Dynamically imports React components

### 3. Parsing (parseMarkdownStory.ts)
- Extracts YAML frontmatter (id, title, category, description)
- Splits body on `## Variant` headers
- For each variant, pairs code blocks with previews:
  - `![](./image.svg)` → StoryImplementation with `image` property
  - `!plot(./component.jsx)` → StoryImplementation with `Plot` component

### 4. Rendering (App.tsx)
```jsx
<section className="preview">
  {Plot ? (
    <div className="live-plot"><Plot /></div>
  ) : (
    <img src={implementation.image} />
  )}
</section>
```

---

## Proposed Slide Integration (Parallel Pattern)

### Design: "Slide" Story Type (Alternative to Code-Based Stories)

#### Option A: Embed Slides in Same Story Format
```markdown
---
id: slideshows/git-intro
title: Git Introduction
category: Slideshows
description: A gentle Git introduction for R users
slideUrl: https://edgar-treischl.github.io/slidesGit/
slideType: reveal  # or "xaringan", "quarto", etc.
---

## Slide Deck

This is an embedded presentation about Git fundamentals.

!slide(https://edgar-treischl.github.io/slidesGit/)
```

**Pros:**
- Reuses existing story infrastructure
- No new routing/navigation needed
- Consistent sidebar + category structure
- Mixed visualization + slide content possible

**Cons:**
- Requires new story type handling
- Need to add `slideUrl` to frontmatter parsing
- Different preview mechanics (iframe vs. code)

#### Option B: Dedicated "Slides" Component
Create a parallel system:
- `src/slides/` directory (mirrors `src/stories/`)
- Separate parsing for slide metadata
- Modified routing: `/slides/git-intro` vs `/charts/scatter`
- Different UI when displaying slides

**Pros:**
- Complete separation of concerns
- Simpler to understand (not mixing paradigms)
- Clear visual distinction in UI

**Cons:**
- Duplicates navigation/routing logic
- More code to maintain
- Sidebar needs dual-category support

---

## Recommended Implementation: Option A (Enhanced Stories)

### Step 1: Extend Story Types
Update `src/stories/types.ts`:
```typescript
export type StoryLanguage = "r" | "python" | "javascript"
export type SlideImplementation = {
  slideUrl: string
  slideType: "reveal" | "xaringan" | "quarto"  // for styling hints
}

export type StoryImplementation = { ... } | SlideImplementation

export type Story = {
  id: string
  title: string
  category: string
  description?: string
  slideUrl?: string  // If present, renders as slide embed instead of code variants
  variants?: StoryVariant[]  // Optional for pure slide stories
}
```

### Step 2: Update Markdown Parser
Extend `parseMarkdownStory.ts`:
```typescript
function parseFrontmatter(text: string): Partial<MarkdownFrontmatter> {
  // ... existing code ...
  // Add: slideUrl, slideType extraction
}

export function parseMarkdownStory(
  content: string,
  imagePath: ...,
  codePath: ...,
  plotPath: ...,
  slideUrl?: string  // extracted from frontmatter
): Story | null {
  // If slideUrl exists, create slide story without variants
  if (slideUrl) {
    return {
      id: frontmatter.id,
      title: frontmatter.title,
      category: frontmatter.category,
      description: frontmatter.description,
      slideUrl,  // No variants needed
    }
  }
  
  // ... existing code variant logic ...
}
```

### Step 3: Update App.tsx Rendering
```jsx
function AppContent() {
  // ... existing state ...
  
  if (story.slideUrl) {
    return (
      <div className="app">
        <aside className="sidebar">
          {/* existing sidebar */}
        </aside>
        
        <main className="content">
          <header>
            {/* breadcrumb, title, description */}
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
            <a href={story.slideUrl} target="_blank" rel="noopener noreferrer">
              Open slides in new tab
            </a>
          </footer>
        </main>
      </div>
    )
  }
  
  // ... existing code variant rendering ...
}
```

### Step 4: Add CSS for Slide Container
```css
.slide-container {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 1rem 0;
}

.embedded-slides {
  width: 100%;
  height: 600px;
  border: 2px solid var(--mfe-template-border);
  border-radius: 0.5rem;
  background: white;
}

@media (max-width: 768px) {
  .embedded-slides {
    height: 400px;
  }
}
```

### Step 5: Add Story Example
```markdown
# src/stories/slideshows/git/story.md

---
id: slideshows/git-intro
title: Git Introduction
category: Slideshows
slideUrl: https://edgar-treischl.github.io/slidesGit/
description: A gentle Git introduction for R users, covering GitHub workflows, branching, and collaboration.
---

## Embedded Presentation

This interactive presentation introduces Git and GitHub concepts. Navigate using arrow keys or the controls in the slide interface.
```

---

## Module Federation Considerations

**Current Setup:** Images inlined as base64 to work cross-origin in MFE
**For Slides:** iframes are cross-origin safe by default
- If slideUrl is on same domain: works fine
- If slideUrl is external: works fine (browsers handle CORS)
- Shared app instance: slideUrl accessible from host's context

**Recommendation:** Store slideUrl as absolute URL in frontmatter:
```yaml
slideUrl: https://edgar-treischl.github.io/slidesGit/
# NOT relative paths
```

---

## Comparison: Before vs After

| Feature | Before | After |
|---------|--------|-------|
| Story Types | Code + Visualizations only | Code + Visualizations + Slide Embeds |
| Sidebar | Only code-based stories | Mixed: code stories + slide stories |
| New Story | 1. Create `.md` + code files + images | 1. Create `.md` with frontmatter + `slideUrl` |
| Rendering | CodeSnippet + Plot/Image | CodeSnippet + Plot/Image **OR** Iframe |
| Routing | `/#/charts/scatter/basic` | `/#/charts/scatter/basic` or `/#/slideshows/git/` |
| Navigation | Language toggle (R/Py/JS) | (None for slides) |

---

## Future Enhancements

1. **Lazy-load iframes**: Use IntersectionObserver to defer loading off-screen slides
2. **Slide gallery mode**: Thumbnail grid of all slideshows
3. **Hybrid stories**: Mix code variants + embedded slide section
4. **Remote slide updates**: Pull `slideUrl` from external config file
5. **Slide sync**: Code examples + related slide section side-by-side
