import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate, HashRouter } from "react-router-dom"
import { stories } from "./stories"
import { parseInlineMarkdown } from "./utils/parseMarkdown"
import { LandingPage } from "./components/LandingPage"
import { Sidebar } from "./components/Sidebar"
import ScrollToTop from "./components/ScrollToTop"
import type { Story } from "./stories/types"

function SlidePreview({ story }: { story: Story }) {
  const [interactive, setInteractive] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const showIframe = interactive || !story.previewImage

  useEffect(() => {
    if (interactive) iframeRef.current?.focus()
  }, [interactive])

  return (
    <section className="slide-preview" aria-label="Presentation preview">
      <div className="slide-preview__heading">
        <h2>Presentation preview</h2>
        <span>{showIframe ? "Interactive" : "Image preview"}</span>
      </div>
      <div className="slide-preview__actions">
        {!showIframe && (
          <button type="button" onClick={() => setInteractive(true)}>
            Load interactive preview
          </button>
        )}
        <a href={story.slideUrl} target="_blank" rel="noreferrer noopener">
          Open presentation <span aria-hidden="true">↗</span>
          <span className="slide-preview__sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <div className="slide-preview__screen">
        {showIframe ? (
          <iframe
            ref={iframeRef}
            src={story.previewUrl || story.slideUrl}
            title={`${story.title} presentation preview`}
            loading="lazy"
            allowFullScreen
          />
        ) : (
          <img src={story.previewImage} alt={`Preview of ${story.title}`} />
        )}
      </div>
    </section>
  )
}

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

      <main className="content content--story">
        <header>
          <div className="breadcrumb">
            {story.category} / {story.title}
          </div>
          <h1>{story.title}</h1>
          {story.description && (
            <div dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(story.description) }} />
          )}
        </header>

        <SlidePreview key={story.id} story={story} />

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
