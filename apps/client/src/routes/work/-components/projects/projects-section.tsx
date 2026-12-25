import { useState } from 'react'

import { LetterDialog } from './letter-dialog'
import { findMail } from './mail-data'
import { MailTable } from './mail-table'
import { loadPaper } from './paper/flight'
import { PostScene } from './post-scene'

import './projects.css'
import './mail.css'
import './mail-shapes.css'
import './mail-small.css'
import './letter.css'

type ProjectsSectionProps = {
  openId: string | undefined
  onClose: (openedHere: boolean) => void
}

export function ProjectsSection({ openId, onClose }: ProjectsSectionProps) {
  const [turn, setTurn] = useState(0)
  const [held, setHeld] = useState(openId)
  const [arrivedOpen, setArrivedOpen] = useState(findMail(openId) !== undefined)
  const [away, setAway] = useState<string>()
  const [ready, setReady] = useState(findMail(openId) === undefined)

  if (openId && openId !== held && !away) setHeld(openId)
  const mail = findMail(held)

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
      <MailTable away={away} onTouch={() => void loadPaper()} />
      {mail && (
        <LetterDialog
          key={`${mail.id}-${turn}`}
          mail={mail}
          open={openId === mail.id}
          fromTable={!arrivedOpen}
          onClose={() => onClose(!arrivedOpen)}
          onLifted={() => setAway(mail.id)}
          onGone={putBack}
        />
      )}
    </section>
  )
}
