import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

import AiAssistant from './-components/ai-assistant'
import ApuniSarkar from './-components/apuni-sarkar'
import ChatForge from './-components/chat-forge'
import Contact from './-components/contact'
import { useCrowd } from './-components/crowd/use-crowd'
import Experience from './-components/experience'
import Hero from './-components/hero'
import Kumbh from './-components/kumbh'
import Nhm from './-components/nhm'
import { CASE_STUDIES, type CaseStudyId } from './-components/portfolio-data'
import Research from './-components/research'
import SiteHeader from './-components/site-header'
import StrayReporter from './-components/stray-reporter'

export const Route = createFileRoute('/')({
  component: PortfolioPage,
})

function PortfolioPage() {
  const [word, setWord] = useState('')
  const { rootRef, pageRef, canvasRef, dogRef, crowdRef, status } = useCrowd()

  return (
    <div data-status={status}>
      <SiteHeader onPause={(paused) => crowdRef.current?.setPaused(paused)} />
      <div ref={rootRef} className="relative overflow-clip">
        <main ref={pageRef} className="relative">
          <Hero
            word={word}
            onWord={(next) => {
              setWord(next)
              crowdRef.current?.setWord(next.trim().toUpperCase())
            }}
          />
          <ApuniSarkar study={studyOf('apuni-sarkar')} />
          <ChatForge study={studyOf('chat-forge')} />
          <AiAssistant
            study={studyOf('ai-assistant')}
            onAsk={(question) => crowdRef.current?.ask(question)}
          />
          <Kumbh study={studyOf('kumbh-2027')} />
          <Nhm study={studyOf('nhm')} />
          <StrayReporter study={studyOf('stray-reporter')} />
          <Research
            study={studyOf('research')}
            onSort={(sorted) => crowdRef.current?.setSorted(sorted)}
          />
          <Experience />
          <Contact word={word.trim()} />
        </main>
        <canvas ref={canvasRef} aria-hidden className="crowd-canvas" />
        <a
          ref={dogRef}
          href="#stray-reporter"
          aria-label="A stray dog. Go to Stray Reporter."
          className="absolute top-0 left-0 z-3 -m-6 size-12 rounded-full crowd-off:hidden"
        />
      </div>
    </div>
  )
}

const studyOf = (id: CaseStudyId) => {
  const study = CASE_STUDIES.find((item) => item.id === id)
  if (!study) throw new Error(`Missing case study: ${id}`)
  return study
}
