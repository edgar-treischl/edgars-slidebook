# Slide Integration Analysis & Design

This directory contains a complete analysis and implementation guide for adding slide support to edgars-slidebook.

## Documents Overview

### 📋 **QUICK_START.md** (START HERE!)
- Step-by-step implementation guide
- Code changes with line numbers
- Testing checklist
- Troubleshooting guide
- **Time commitment:** 15-30 minutes

### 📊 **SLIDES_INTEGRATION_SUMMARY.md**
- Complete overview of the approach
- How visualizations currently work
- Why the recommended strategy is best
- Module Federation considerations
- FAQ section

### 🏗️ **slides-integration-plan.md**
- Two design options (Option A: recommended, Option B: alternative)
- Detailed explanation of each step
- When to use each approach
- Future enhancement ideas

### 📈 **data-flow-comparison.md**
- Visual diagrams of current flow vs. proposed flow
- Side-by-side markdown file comparisons
- Parser logic decision tree
- Example files for both story types

### ✅ **implementation-checklist.md**
- Full 6-phase implementation checklist
- Ready-to-copy code snippets
- Potential issues and solutions
- Test cases

---

## The Approach (TL;DR)

**Goal:** Embed external slide presentations (e.g., https://edgar-treischl.github.io/slidesGit/) in the same story system as code visualizations.

**Strategy:** Extend the existing Story type with an optional `slideUrl` field. When present, render an iframe instead of code variants.

**Changes needed:**
1. Add `slideUrl?: string` to Story type
2. Update parser to check for slideUrl → early return (no variant parsing)
3. Update App.tsx to conditionally render iframe view
4. Add CSS for responsive slide container
5. Create first slide story markdown file

**Why this works:**
- Minimal code changes (5-10 lines per file)
- Reuses routing, navigation, sidebar
- Backward compatible (existing code stories unchanged)
- Cross-origin safe (iframes work natively)
- Low risk

---

## File Structure After Implementation

```
src/
├── stories/
│   ├── charts/
│   │   └── alluvial/
│   │       ├── story.md
│   │       ├── plot01.R
│   │       ├── plot01-r.svg
│   │       └── ...
│   ├── slideshows/           ← NEW
│   │   └── git/              ← NEW
│   │       └── story.md      ← NEW (10 lines)
│   ├── misc/
│   │   └── fun/
│   │       └── story.md
│   ├── index.ts              ← No changes needed
│   ├── types.ts              ← Update type
│   └── parseMarkdownStory.ts ← Add slideUrl check
├── App.tsx                   ← Add slide rendering
└── App.css                   ← Add slide styles
```

---

## Next Steps

1. **Review SLIDES_INTEGRATION_SUMMARY.md** for full context
2. **Follow QUICK_START.md** to implement
3. **Reference implementation-checklist.md** for detailed instructions
4. **Consult data-flow-comparison.md** if you need visual context

---

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Extend existing Story type | Reuses routing, navigation, sidebar, categories |
| Slide-only stories (no code variants) | Keeps things simple; can add hybrid support later |
| Iframe embed for display | Native browser support, cross-origin safe |
| Absolute URLs only | Works with Module Federation |
| New "Slideshows" category | Semantic grouping, doesn't clutter existing categories |

---

## Questions?

See **FAQ** section in SLIDES_INTEGRATION_SUMMARY.md for answers to common questions about:
- Where slides live
- Mixing code and slides
- Module Federation compatibility
- Thumbnails and error handling

---

Generated: 2026-11-30
Based on analysis of edgars-slidebook codebase
