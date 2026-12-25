import { useNavigate, useSearch } from '@tanstack/react-router'
import { useRef, useState } from 'react'

import { BenchCanvas, type BenchControls, type BenchMode } from './bench-canvas'
import { PartsIndex } from './parts-index'
import { PRODUCTS, productAnchor } from './product-data'
import { ProductPlate } from './product-plate'
import { ProductViewer } from './product-viewer'
import './projects.css'
import './still.css'

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function ProjectsSection() {
  const root = useRef<HTMLElement>(null)
  const controls = useRef<BenchControls>(null)
  const [mode, setMode] = useState<BenchMode>(() =>
    calm() ? 'still' : 'loading',
  )
  const { open } = useSearch({ from: '/work/' })
  const navigate = useNavigate({ from: '/work/' })
  const opened = PRODUCTS.find(({ id }) => id === open)

  const openedHere = useRef(false)

  const stay = { resetScroll: false, hashScrollIntoView: false }

  async function show(id: string) {
    const hash = productAnchor(id)
    openedHere.current = true
    await navigate({ search: {}, hash, replace: true, ...stay })
    await navigate({ search: { open: id }, hash, ...stay })
  }

  function close() {
    if (openedHere.current) {
      openedHere.current = false
      window.history.back()
      return
    }
    void navigate({ search: {}, hash: true, replace: true, ...stay })
  }

  return (
    <section
      ref={root}
      id="projects"
      aria-labelledby="projects-title"
      data-mode={mode}
      className="story bench font-body relative text-ink"
    >
      {mode !== 'still' && (
        <BenchCanvas
          root={root}
          controls={controls}
          paused={opened !== undefined}
          mode={mode}
          onModeChange={setMode}
          onOpen={(id) => void show(id)}
        />
      )}
      <PartsIndex products={PRODUCTS} />
      {PRODUCTS.map((product) => (
        <ProductPlate
          key={product.id}
          product={product}
          onOpen={() => void show(product.id)}
          onLayer={
            mode === 'live'
              ? (layer) => controls.current?.goTo(product.id, layer)
              : undefined
          }
        />
      ))}
      {opened && (
        <ProductViewer key={opened.id} product={opened} onClose={close} />
      )}
    </section>
  )
}
