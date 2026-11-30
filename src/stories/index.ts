import type { Story } from "./types"
import { parseMarkdownStory } from "./parseMarkdownStory"

// Load markdown files using new Vite glob syntax
const markdownModules = import.meta.glob("./**/story.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>

// Load all story images eagerly as inlined base64 data URIs. Using `?inline`
// embeds each image directly into the JS bundle, so the reference stays valid
// both locally and when this app is consumed remotely via Module Federation
// (an emitted asset URL would otherwise resolve against the host app's base
// path instead of this remote's).
const imageModules = import.meta.glob(
  "./**/*.{png,jpg,jpeg,gif,svg}",
  { eager: true, query: "?inline", import: "default" },
) as Record<string, string>

export const stories = Object.entries(markdownModules)
  .map(([path, content]) => {
    // Extract base directory from path (e.g., "./slideshows/git/story.md" -> "slideshows/git")
    const basePath = path.replace(/\/story\.md$/, "")

    // Resolve an image name relative to this story's directory
    const imagePath = (imageName: string) => {
      const key = `${basePath}/${imageName}`
      const url = imageModules[key]

      if (!url) {
        console.warn(`Story image not found: ${key}`)
        return ""
      }

      return url
    }

    return parseMarkdownStory(content, imagePath)
  })
  .filter((story) => story !== null) as Story[]
