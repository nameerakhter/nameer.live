import { useEffect, useRef, useState } from 'react'

import { Caption } from '../../../-components/caption'

import type { PostPlayer } from './scene/post-player'
import { post } from './sound/world'

import { useMountEffect } from '@/hooks/use-mount-effect'

type PostSceneProps = {
  paused: boolean
}

export function PostScene({ paused }: PostSceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const player = useRef<PostPlayer>(null)
  const [drawn, setDrawn] = useState(false)

  useMountEffect(function drawPostOffice() {
    let stopped = false
    const start = async () => {
      const [{ PostPlayer }] = await Promise.all([
        import('./scene/post-player'),
        document.fonts.load('100px "Yatra One"'),
      ])
      if (stopped || !canvas.current) return
      player.current = new PostPlayer(canvas.current, setDrawn)
      player.current.pause(paused)
    }
    start().catch(() => setDrawn(false))
    return () => {
      stopped = true
      player.current?.dispose()
      player.current = null
    }
  })

  useEffect(
    function restWhileReading() {
      player.current?.pause(paused)
    },
    [paused],
  )

  return (
    <div ref={post.attach} className="post-scene relative overflow-hidden">
      <picture>
        <source
          media="(max-width: 374px)"
          srcSet="/work/post/scene-small.webp"
        />
        <source
          media="(max-width: 480px)"
          srcSet="/work/post/scene-tall.webp"
        />
        <source
          media="(max-aspect-ratio: 11/10)"
          srcSet="/work/post/scene-mid.webp"
        />
        <img
          src="/work/post/scene.webp"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />
      </picture>
      <canvas
        ref={canvas}
        aria-hidden
        className={`absolute inset-0 size-full transition-opacity duration-500 ${drawn ? 'opacity-100' : 'opacity-0'}`}
      />
      <div className="post-title absolute">
        <h1 id="work-title" className="work-name font-display">
          The work, by post
        </h1>
        <Caption className="relative w-fit">
          <p>
            Eleven products I built or worked on. Pick up a piece of post and it
            opens into the product.
          </p>
        </Caption>
      </div>
    </div>
  )
}
