/**
 * Simple markdown to HTML converter for story descriptions and content.
 * Supports: bold (**text**), italic (*text*), code (`text`), links ([text](url)),
 * paragraph breaks, single line breaks, and "- item" bullet lists.
 */
export function parseInlineMarkdown(text: string): string {
  if (!text) return ""

  function inline(line: string): string {
    let html = line
      // Escape HTML special characters first
      .replace(/&(?!#?\w+;)/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")

    // Bold: **text** -> <strong>text</strong>
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")

    // Italic: *text* -> <em>text</em>
    html = html.replace(/\*(.+?)\*/g, "<em>$1</em>")

    // Code: `text` -> <code>text</code>
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>")

    // Links: [text](url) -> <a href="url">text</a>
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')

    return html
  }

  const blocks = text.split(/\n\n+/).map((block) => {
    const lines = block.split("\n")

    // A contiguous run of "- " lines becomes a bullet list
    if (lines.every((line) => line.trim().startsWith("- "))) {
      const items = lines
        .map((line) => `<li>${inline(line.trim().slice(2))}</li>`)
        .join("")
      return `<ul>${items}</ul>`
    }

    return `<p>${lines.map(inline).join("<br>")}</p>`
  })

  return blocks.filter((block) => block.trim()).join("")
}
