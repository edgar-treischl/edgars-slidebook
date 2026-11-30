import { useNavigate } from "react-router-dom"
import { stories } from "../stories"
import { SlideIcon } from "../assets/icons"
import { Sidebar } from "./Sidebar"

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
          <p>Browse slide presentations. Select a story from the sidebar to get started.</p>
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
                      onClick={() => navigate(`/${story.id}`)}
                    >
                      <div className="card-image">
                        {story.previewImage ? (
                          <img src={story.previewImage} alt={story.title} />
                        ) : (
                          <div className="card-image--slide">
                            <SlideIcon className="card-slide-icon" />
                            <span>Slides</span>
                          </div>
                        )}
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
