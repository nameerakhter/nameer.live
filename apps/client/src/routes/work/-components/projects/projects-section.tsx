import { useState } from 'react'

import { LetterDialog } from './letter-dialog'
import { findMail } from './mail-data'
import { MailTable } from './mail-table'
import { warmPaper } from './paper/flight'
import { PostScene } from './post-scene'

import { useMountEffect } from '@/hooks/use-mount-effect'

import './projects.css'
import './mail.css'
import './mail-shapes.css'
import './mail-small.css'
import './letter.css'
import './letter-small.css'

const QUIET_AFTER = 1500

type ProjectsSectionProps = {
  openId: string | undefined
  onClose: (canGoBack: boolean) => void
}

export function ProjectsSection({ openId, onClose }: ProjectsSectionProps) {
  const [turn, setTurn] = useState(0)
  const [held, setHeld] = useState(openId)
  const [arrivedOpen, setArrivedOpen] = useState(findMail(openId) !== undefined)
  const [away, setAway] = useState<string>()
  const [ready, setReady] = useState(findMail(openId) === undefined)

  if (openId && openId !== held && !away) setHeld(openId)
  const mail = findMail(held)

  useMountEffect(function warmPaperWhenQuiet() {
    const timer = window.setTimeout(warm, QUIET_AFTER)
    return () => window.clearTimeout(timer)
  })

  function putBack() {
    setTurn(turn + 1)
    setAway(undefined)
    setHeld(undefined)
    setArrivedOpen(false)
    setReady(true)
  }

  return (
    <section aria-labelledby="work-title">
      <PostScene paused={mail !== undefined || !ready} />
      <MailTable away={away} onTouch={warm} />
      {mail && (
        <LetterDialog
          key={`${mail.id}-${turn}`}
          mail={mail}
          open={openId === mail.id}
          fromTable={!arrivedOpen}
          onClose={(historyUntouched) =>
            onClose(!arrivedOpen && historyUntouched)
          }
          onLifted={() => setAway(mail.id)}
          onGone={putBack}
        />
      )}
    </section>
  )
}

function warm() {
  warmPaper().catch(() => undefined)
}
