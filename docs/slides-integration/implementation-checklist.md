# Implementation Checklist: Slide Integration

## Phase 1: Type System Updates
- [ ] Update `src/stories/types.ts`
  - [ ] Add `SlideImplementation` type (optional, for type safety)
  - [ ] Add `slideUrl?: string` to `Story` type
  - [ ] Keep `variants` optional for slide-only stories
  
## Phase 2: Parser Updates
- [ ] Update `src/stories/parseMarkdownStory.ts`
  - [ ] Extract `slideUrl` from frontmatter
  - [ ] Handle both code stories + slide stories
  - [ ] Return early with slide story (no variants parsing)
  - [ ] Update `MarkdownFrontmatter` interface

## Phase 3: UI Components
- [ ] Update `src/App.tsx`
  - [ ] Add conditional rendering: `if (story.slideUrl) { return <SlideView /> }`
  - [ ] Keep existing code story rendering
  - [ ] Add footer with "Open slides in new tab" link
  
- [ ] Update `src/App.css` or component styles
  - [ ] Add `.slide-container` with responsive sizing
  - [ ] Add `.embedded-slides` iframe styles (600px height, 100% width)
  - [ ] Mobile breakpoint (reduce height to 400px)

## Phase 4: First Story (Test Case)
- [ ] Create `src/stories/slideshows/git/story.md`
  - [ ] Required frontmatter: id, title, category, slideUrl, description
  - [ ] Example: Point to your https://edgar-treischl.github.io/slidesGit/

## Phase 5: Testing
- [ ] `yarn build` - Verify TypeScript compiles
- [ ] `yarn dev` - Start dev server
  - [ ] Check sidebar shows new "Slideshows" category
  - [ ] Click on "Git Introduction" story
  - [ ] Verify iframe loads the slides
  - [ ] Check responsive behavior (resize window)
  - [ ] Test "Open in new tab" link
- [ ] `yarn lint` - Check ESLint passes
- [ ] `yarn test` - Verify tests still pass (parser tests may need update)

## Phase 6: Enhance (Optional)
- [ ] Add more slide stories
- [ ] Update parser tests if adding test coverage for slide stories
- [ ] Consider lazy-loading iframes for performance
- [ ] Add thumbnail/preview images for slide stories in gallery view

---

## Code Snippets Ready to Copy

### 1. Types (src/stories/types.ts)
```typescript
// Add this alongside existing types:
export type Story = {
  id: string
  title: string
  category: string
  description?: string
  slideUrl?: string  // NEW: for embedded slides
  variants?: StoryVariant[]  // Keep variants for code stories
}
```

### 2. Parser (src/stories/parseMarkdownStory.ts)
```typescript
// In parseFrontmatter function, add:
// (after existing key extraction)
// - Already handles `slideUrl` as generic key-value

// At top of parseMarkdownStory function, check:
if (frontmatter.slideUrl) {
  return {
    id: frontmatter.id,
    title: frontmatter.title,
    category: frontmatter.category,
    description: frontmatter.description,
    slideUrl: frontmatter.slideUrl,
    // No variants for pure slide stories
  }
}
```

### 3. App.tsx Rendering
```typescript
// Add after finding story but before existing rendering:
if (story?.slideUrl) {
  return (
    <div className="app">
      <aside className="sidebar">
        {/* Copy sidebar code from existing AppContent */}
      </aside>
      <main className="content">
        <header>
          <div className="breadcrumb">{story.category}</div>
          <h1>{story.title}</h1>
          {story.description && (
            <div dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(story.description) }} />
          )}
        </header>
        <section className="slide-container">
          <iframe
            src={story.slideUrl}
            className="embedded-slides"
            title={story.title}
            allow="fullscreen"
          />
        </section>
        <footer className="slide-footer">
          <a href={story.slideUrl} target="_blank" rel="noopener noreferrer">
            Open slides in new tab ↗
          </a>
        </footer>
      </main>
    </div>
  )
}
```

### 4. CSS (src/App.css)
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
  border: 1px solid var(--mfe-template-border, #e0e0e0);
  border-radius: 0.5rem;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.slide-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1rem 0;
  margin-top: 1rem;
  border-top: 1px solid var(--mfe-template-border, #e0e0e0);
}

.slide-footer a {
  color: var(--mfe-template-link, #0066cc);
  text-decoration: none;
  transition: color 0.2s;
}

.slide-footer a:hover {
  color: var(--mfe-template-link-hover, #0052a3);
  text-decoration: underline;
}

@media (max-width: 768px) {
  .embedded-slides {
    height: 400px;
  }
  
  .slide-container {
    margin: 1rem 0;
  }
}
```

### 5. Example Story File
```markdown
---
id: slideshows/git-intro
title: Git(Hub) Introduction
category: Slideshows
slideUrl: https://edgar-treischl.github.io/slidesGit/
description: A gentle Git introduction for R users. Learn about version control, GitHub workflows, branching, and collaboration.
---

## Presentation

Navigate through the slides using arrow keys or the slide controls. This presentation covers:

- Git fundamentals
- GitHub workflows
- Branching strategies
- Pull requests and code review
- Collaboration best practices
```

---

## Potential Issues & Solutions

| Issue | Solution |
|-------|----------|
| Parser tests fail | Update tests to expect `variants` optional when `slideUrl` exists |
| iframe not loading | Check CORS headers on slide URL (usually not an issue for public URLs) |
| iframe height wrong | Adjust breakpoints or use `aspect-ratio: 16/9` CSS instead of fixed height |
| "Variants" buttons appear | Only show for stories with `variants.length > 1` (should already work) |
| Sidebar too long | Category grouping handles this—just ensure good category names |
| Responsive layout broken | Test at 768px, 480px breakpoints with `yarn dev` |

