import { useNavigate } from "react-router-dom"
import { stories } from "../stories"
import { SlideIcon } from "../assets/icons"
import { Sidebar } from "./Sidebar"
import type { StoryImplementation } from "../stories/types"

function StoryThumbnail({ implementation, title }: {
  implementation: StoryImplementation
  title: string
}) {
  const Plot = implementation.Plot
  return Plot ? <Plot /> : <img src={implementation.image} alt={title} />
}

export function LandingPage() {
  const navigate = useNavigate()
  const categories = [...new Set(stories.map((s) => s.category))]

  return (
    <div className="app">
      <Sidebar />

      <main className="content">
        <header>
          <div className="breadcrumb">Welcome</div>
          <h1>Edgar's Slideshow</h1>
          <p>Explore data visualization examples built with R, Python, and JavaScript. Select a story from the sidebar to get started.</p>
        </header>

        <section className="gallery-grid">
          {categories.map((category) => (
            <div key={category} className="category-group">
              <h2>{category}</h2>
              <div className="story-cards">
                {stories
                  .filter((s) => s.category === category)
                  .map((story) => (
                    <button
                      key={story.id}
                      className="story-card"
                      onClick={() => {
                        if (story.slideUrl && story.variants.length === 0) {
                          navigate(`/${story.id}`)
                        } else {
                          navigate(
                            `/${story.id}/${story.variants[0].id}`,
                          )
                        }
                      }}
                    >
                      <div className="card-image">
                        {story.previewImage ? (
                          <img src={story.previewImage} alt={story.title} />
                        ) : story.slideUrl && story.variants.length === 0 ? (
                          <div className="card-image--slide">
                            <SlideIcon className="card-slide-icon" />
                            <span>Slides</span>
                          </div>
                        ) : story.variants[0] ? (
                          <StoryThumbnail
                            implementation={story.variants[0].implementations[0]}
                            title={story.title}
                          />
                        ) : null}
                      </div>
                      <div className="card-text">
                        <h3>{story.title}</h3>
                        {story.description && (
                          <p>{story.description}</p>
                        )}
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}
