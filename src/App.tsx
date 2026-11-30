import { useEffect } from "react"
import { useLocation, useNavigate, HashRouter } from "react-router-dom"
import { stories } from "./stories"
import { parseInlineMarkdown } from "./utils/parseMarkdown"
import { LandingPage } from "./components/LandingPage"
import { Sidebar } from "./components/Sidebar"
import ScrollToTop from "./components/ScrollToTop"

function AppContent() {
  const location = useLocation()
  const navigate = useNavigate()

  const path = location.pathname.replace(/^\/|\/$/g, "")
  const isLandingPage = !path

  const story = stories.find((item) => item.id === path) ?? null

  useEffect(() => {
    if (isLandingPage) return

    if (!story) {
      navigate("/", { replace: true })
    }
  }, [story, isLandingPage, navigate])

  if (isLandingPage) {
    return <LandingPage />
  }

  if (!story) {
    return null
  }

  return (
    <div className="app">
      <Sidebar activeStoryId={story.id} />

      <main className="content">
        <header>
          <div className="breadcrumb">
            {story.category} / {story.title}
          </div>
          <h1>{story.title}</h1>
          {story.description && (
            <div dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(story.description) }} />
          )}
        </header>

        <div className="slide-preview">
          {story.previewImage ? (
            <section className="preview" aria-label="Slide preview">
              <img
                src={story.previewImage}
                alt={`Preview of ${story.title} slides`}
                className="preview-raster"
              />
            </section>
          ) : (
            <iframe
              src={story.slideUrl}
              title={story.title}
              className="slide-iframe"
            />
          )}

          <div className="slide-footer">
            <a href={story.slideUrl} target="_blank" rel="noreferrer noopener">
              Open Presentation ↗
            </a>
          </div>
        </div>

        {story.content && (
          <div
            className="story-content"
            dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(story.content) }}
          />
        )}
      </main>
    </div>
  )
}

function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <AppContent />
    </HashRouter>
  )
}

export default App
