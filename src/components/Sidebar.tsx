import { useNavigate } from "react-router-dom"
import { stories } from "../stories"
import { SlideIcon } from "../assets/icons"
import type { Story } from "../stories/types"

function storyPath(story: Story): string {
  return story.slideUrl && story.variants.length === 0
    ? `/${story.id}`
    : `/${story.id}/${story.variants[0]?.id ?? ""}`
}

export function Sidebar({ activeStoryId }: { activeStoryId?: string }) {
  const navigate = useNavigate()
  const categories = [...new Set(stories.map((item) => item.category))]

  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => navigate("/")}>
        <SlideIcon className="brand-mark" />
        <div>
          <strong>Edgar's Slideshow</strong>
        </div>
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
                  className={item.id === activeStoryId ? "story active" : "story"}
                  onClick={() => navigate(storyPath(item))}
                >
                  {item.title}
                </button>
              ))}
          </div>
        ))}
      </nav>
    </aside>
  )
}
