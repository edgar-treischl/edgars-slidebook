# Quick Start: Adding Slide Stories

## In 5 Minutes

### 1. Update Type Definition
**File:** `src/stories/types.ts`

```typescript
export type Story = {
  id: string
  title: string
  category: string
  description?: string
  slideUrl?: string  // ← ADD THIS LINE
  variants?: StoryVariant[]
}
```

### 2. Update Parser
**File:** `src/stories/parseMarkdownStory.ts`

After line ~95 (before `// Extract variants from h2 sections`), add:

```typescript
  // Handle slide stories (early return)
  if (frontmatter.slideUrl) {
    return {
      id: frontmatter.id,
      title: frontmatter.title,
      category: frontmatter.category,
      description: frontmatter.description,
      slideUrl: frontmatter.slideUrl,
    }
  }
```

### 3. Update App Rendering
**File:** `src/App.tsx`

After line ~160 (after `const variant = ...`), add:

```typescript
  // Handle slide stories
  if (story?.slideUrl && !variant) {
    return (
      <div className="app">
        <aside className="sidebar">
          <button className="brand" onClick={() => navigate("/")} >
            <SlideIcon className="brand-mark" />
            <div><strong>Edgar's Slideshow</strong></div>
          </button>
          <nav>
            {categories.map((category) => (
              <div key={category} className="category">
                <div className="category-title">{category}</div>
                {stories
                  .filter((item) => item.category === category)
                  .map((item) => (
                    <button
                      key={item.id}
                      className={item.id === story.id ? "story active" : "story"}
                      onClick={() => selectStory(item.id)}
                    >
                      {item.title}
                    </button>
                  ))}
              </div>
            ))}
          </nav>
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

### 4. Add CSS
**File:** `src/App.css`

Add at the end:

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

.slide-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1rem 0;
  margin-top: 1rem;
  border-top: 1px solid var(--mfe-template-border, #ddd);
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

### 5. Create First Slide Story
**File:** `src/stories/slideshows/git/story.md`

```markdown
---
id: slideshows/git-intro
title: Git Introduction
category: Slideshows
slideUrl: https://edgar-treischl.github.io/slidesGit/
description: A gentle Git introduction for R users. Learn version control, GitHub workflows, branching, and collaboration.
---

## Presentation

Navigate using arrow keys or the slide controls. Topics covered:

- Git fundamentals and workflows
- GitHub features and collaboration
- Branching strategies
- Pull requests and code review
- Best practices for teams
```

### 6. Test
```bash
yarn dev
# Then navigate to http://localhost:5174/#/slideshows/git-intro
# You should see the Git slides embedded!
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "variants is not defined" | Make sure `variants?:` is optional in Story type |
| Iframe appears blank | Check slideUrl is correct and accessible |
| "Cannot read property 'slideUrl'" | Add `story?.slideUrl` check with optional chaining |
| Sidebar doesn't show new story | File might not be in glob pattern—check path is `src/stories/*/story.md` |
| CSS styles not applied | Make sure class names match: `.slide-container`, `.embedded-slides` |
| Build fails with TypeScript error | Verify types.ts was updated correctly and rebuilt |

---

## Full Checklist

- [ ] Update `src/stories/types.ts` → add `slideUrl?: string`
- [ ] Update `src/stories/parseMarkdownStory.ts` → add slideUrl check
- [ ] Update `src/App.tsx` → add slide view rendering
- [ ] Update `src/App.css` → add slide container styles
- [ ] Create `src/stories/slideshows/git/story.md`
- [ ] Run `yarn dev` and test
- [ ] Run `yarn build` to verify TypeScript compiles
- [ ] Run `yarn lint` and `yarn test`

**Total time: 15-30 minutes**

