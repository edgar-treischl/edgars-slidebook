import type { Story } from "./types"

interface MarkdownFrontmatter {
  id: string
  title: string
  category: string
  description?: string
  slideUrl?: string
  previewUrl?: string
  preview?: string
}

/**
 * Parses a markdown story file with YAML-like frontmatter followed by a
 * free-form body describing the slide presentation.
 *
 * Format:
 * ```
 * ---
 * id: slideshows/example
 * title: Example Slides
 * category: Slideshows
 * slideUrl: https://example.com/slides
 * previewUrl: https://example.com/slides#/agenda
 * preview: preview.png
 * description: Optional short description
 * ---
 *
 * Any additional markdown content about the presentation.
 * ```
 */
export function parseMarkdownStory(
  content: string,
  imagePath: (imageName: string) => string,
): Story | null {
  const frontmatterMatch = content.match(
    /^---\n([\s\S]*?)\n---\n([\s\S]*)$/,
  )

  if (!frontmatterMatch) {
    console.warn("Story markdown missing frontmatter")
    return null
  }

  const frontmatter = parseFrontmatter(frontmatterMatch[1])
  const body = frontmatterMatch[2].trim()

  if (
    !frontmatter.id ||
    !frontmatter.title ||
    !frontmatter.category
  ) {
    console.warn(
      "Story frontmatter missing required fields: id, title, category",
    )
    return null
  }

  if (!frontmatter.slideUrl) {
    console.warn(`Story "${frontmatter.id}" is missing a slideUrl`)
    return null
  }

  // Drop a leading "## Heading" line (redundant with the page's own title)
  // and keep the remaining body as the story's descriptive content.
  const contentBody = body.replace(/^##[^\n]*\n+/, "").trim()

  return {
    id: frontmatter.id,
    title: frontmatter.title,
    category: frontmatter.category,
    description: frontmatter.description,
    slideUrl: frontmatter.slideUrl,
    previewUrl: frontmatter.previewUrl,
    previewImage: frontmatter.preview ? imagePath(frontmatter.preview) : undefined,
    content: contentBody || undefined,
  }
}

function parseFrontmatter(text: string): Partial<MarkdownFrontmatter> {
  const result: Partial<MarkdownFrontmatter> = {}

  const lines = text.split("\n")
  for (const line of lines) {
    const match = line.match(/^(\w+):\s*(.+)$/)
    if (match) {
      const [, key, value] = match
      result[key as keyof MarkdownFrontmatter] = value.trim()
    }
  }

  return result
}
