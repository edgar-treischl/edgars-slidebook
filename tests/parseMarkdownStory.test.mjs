import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import { test } from "node:test"
import ts from "typescript"

const source = readFileSync(new URL("../src/stories/parseMarkdownStory.ts", import.meta.url), "utf8")
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2023 },
})
const { parseMarkdownStory } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
)

const story = (frontmatterExtra, body = "") => `---
id: slideshows/example
title: Example
category: Slideshows
slideUrl: https://example.com/slides
${frontmatterExtra}
---

${body}
`
const imagePath = (name) => `image:${name}`

test("parses required frontmatter fields", () => {
  const result = parseMarkdownStory(story("description: Shared story."), imagePath)
  assert.equal(result.id, "slideshows/example")
  assert.equal(result.title, "Example")
  assert.equal(result.category, "Slideshows")
  assert.equal(result.slideUrl, "https://example.com/slides")
  assert.equal(result.description, "Shared story.")
})

test("resolves an optional preview image via the image resolver", () => {
  const result = parseMarkdownStory(story("preview: preview.png"), imagePath)
  assert.equal(result.previewImage, "image:preview.png")
})

test("story without a preview field has no previewImage", () => {
  const result = parseMarkdownStory(story(""), imagePath)
  assert.equal(result.previewImage, undefined)
})

test("keeps an optional preview URL separate from the presentation URL", () => {
  const result = parseMarkdownStory(
    story("previewUrl: https://example.com/slides?mode=preview#/agenda"),
    imagePath,
  )
  assert.equal(result.previewUrl, "https://example.com/slides?mode=preview#/agenda")
  assert.equal(result.slideUrl, "https://example.com/slides")
  assert.equal(parseMarkdownStory(story(""), imagePath).previewUrl, undefined)
})

test("keeps body content, stripping a leading H2 heading", () => {
  const result = parseMarkdownStory(
    story("", "## Heading\n\nSome details.\n\nMore details."),
    imagePath,
  )
  assert.equal(result.content, "Some details.\n\nMore details.")
})

test("body without a leading heading is kept as-is", () => {
  const result = parseMarkdownStory(story("", "Just some details."), imagePath)
  assert.equal(result.content, "Just some details.")
})

test("missing frontmatter fields are rejected", (context) => {
  context.mock.method(console, "warn", () => {})
  assert.equal(parseMarkdownStory("no frontmatter here", imagePath), null)
  assert.equal(
    parseMarkdownStory("---\ntitle: Missing id\ncategory: Slideshows\n---\n", imagePath),
    null,
  )
})

test("missing slideUrl is rejected", (context) => {
  context.mock.method(console, "warn", () => {})
  const result = parseMarkdownStory(
    "---\nid: slideshows/example\ntitle: Example\ncategory: Slideshows\n---\n",
    imagePath,
  )
  assert.equal(result, null)
  assert.ok(console.warn.mock.calls.some(({ arguments: args }) => args[0].includes("slideUrl")))
})

test("every repository story resolves its frontmatter and preview asset", () => {
  const root = new URL("../src/stories/", import.meta.url)
  for (const name of readdirSync(root, { recursive: true }).filter((name) => name.endsWith("story.md"))) {
    const file = new URL(name, root)
    const resolveImage = (imageName) => readFileSync(new URL(imageName, file), "utf8")
    const result = parseMarkdownStory(readFileSync(file, "utf8"), resolveImage)
    assert.ok(result, `${name} should parse`)
    assert.ok(result.slideUrl, `${name} should have a slideUrl`)
  }
})
