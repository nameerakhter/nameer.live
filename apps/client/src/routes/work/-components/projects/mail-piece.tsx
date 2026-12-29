import { Link } from '@tanstack/react-router'
import { useMemo } from 'react'

import { INSIDE } from './mail-data'
import type { Mail } from './mail-parts'
import {
  airStripes,
  cardLines,
  cloth,
  crossLines,
  declaration,
  formLines,
  outline,
  perforation,
  postmark,
  riverLines,
  seal,
  string,
  wrapper,
} from './marks'

declare module 'react' {
  interface CSSProperties {
    '--shape'?: string
  }
}

type MailPieceProps = {
  mail: Mail
  away: boolean
  onTouch: () => void
}

const SHAPE: Record<string, readonly [number, number]> = {
  taxida: [420, 280],
  'apuni-sarkar': [580, 200],
  'chat-forge': [435, 300],
  'ai-assistant': [420, 280],
  'kumbh-2027': [300, 390],
  nhm: [312, 390],
  'mjr-exports': [320, 380],
  'stray-reporter': [504, 240],
  research: [220, 440],
  'ml-explainer': [378, 280],
  'nineteen-models': [300, 350],
}

const EXTRA: Record<string, (width: number, height: number) => string> = {
  'apuni-sarkar': formLines,
  'chat-forge': string,
  'ai-assistant': cardLines,
  'kumbh-2027': riverLines,
  nhm: crossLines,
  'mjr-exports': declaration,
  'stray-reporter': airStripes,
  research: wrapper,
  'ml-explainer': perforation,
  'nineteen-models': cloth,
}

export function MailPiece({ mail, away, onTouch }: MailPieceProps) {
  const [width, height] = SHAPE[mail.id]
  const art = useMemo(() => {
    const seed = mail.id.length * 7
    return {
      outline: outline(width, height, seed),
      extra: EXTRA[mail.id]?.(width, height),
      postmark: postmark(seed),
    }
  }, [mail.id, width, height])

  return (
    <li data-mail={mail.id} className="mail">
      <Link
        to="/work"
        search={{ project: mail.id }}
        state={{ fromPage: true }}
        resetScroll={false}
        onPointerEnter={onTouch}
        onFocus={onTouch}
        aria-label={`${mail.title}. ${mail.result} ${INSIDE[mail.inside]}.`}
        style={{ '--shape': `${width} / ${height}` }}
        className={`mail-link relative block text-ink ${away ? 'invisible' : ''}`}
      >
        <span aria-hidden className="mail-shadow absolute inset-0 bg-ink/45" />
        <span
          data-face
          style={{ backgroundColor: mail.paper }}
          className="mail-face absolute inset-0 block overflow-hidden"
        >
          {art.extra && (
            <img
              src={art.extra}
              alt=""
              className="absolute inset-0 size-full"
            />
          )}
          <img src={art.postmark} alt="" className="mail-postmark" />
          <span className="mail-form font-medium">{mail.form}</span>
          <span className="mail-words">
            <span className="mail-title block font-display">{mail.title}</span>
            <span className="mail-result block">{mail.result}</span>
          </span>
          <span className="mail-inside font-semibold">
            {INSIDE[mail.inside]}
          </span>
          <img
            src={`/work/post/stamp-${mail.id}.webp`}
            alt=""
            className="mail-stamp"
          />
          {mail.id === 'nhm' && (
            <img src={seal()} alt="" className="mail-seal" />
          )}
          <img
            src={art.outline}
            alt=""
            data-unprinted
            className="absolute inset-0 size-full"
          />
        </span>
      </Link>
    </li>
  )
}
