import { LayerNotes } from './layer-notes'
import { type Product, productAnchor } from './product-data'

type ProductPlateProps = {
  product: Product
  onOpen: () => void
  onLayer?: (layer: number) => void
}

export function ProductPlate({ product, onOpen, onLayer }: ProductPlateProps) {
  const { id, title, role, summary, result, live, links } = product
  const outside = links.filter(({ href }) => href !== live?.href)

  return (
    <article
      id={productAnchor(id)}
      data-page={id}
      data-shot={product.place}
      aria-labelledby={`${id}-title`}
      className="page plate relative"
      style={{ '--paper': product.paper }}
    >
      <div data-frame className="plate-frame pointer-events-none">
        <div className="plate-text">
          <div className="plate-title *:pointer-events-auto">
            <h2
              id={`${id}-title`}
              className="font-display text-[1.6rem]/[1.02] min-[360px]:text-[1.9rem]/[1.02] text-balance md:text-[clamp(2.2rem,3.4vw,3.4rem)]"
            >
              {title}
            </h2>
            <p className="mt-1 text-[13px]/snug min-[360px]:text-sm/snug font-medium text-balance md:mt-2 md:text-base/snug">
              {role}
            </p>
          </div>
          <div className="plate-summary *:pointer-events-auto">
            {result && (
              <p className="max-w-[34ch] text-[15px]/snug md:text-lg/snug">
                <strong className="font-display block text-2xl/tight font-normal md:text-[1.9rem]/tight">
                  {result.figure}
                </strong>
                {result.text}
              </p>
            )}
            <p className="mt-2 first:mt-0 max-w-[44ch] text-[15px]/snug md:not-first:mt-4 md:text-base/normal">
              {summary}
            </p>
            <p className="mt-3 hidden max-w-[40ch] text-sm md:block">
              {product.tags.join(' · ')}
            </p>
          </div>
          <p className="plate-actions *:pointer-events-auto">
            <button type="button" className="plate-button" onClick={onOpen}>
              {actionName(product)}
            </button>
            {outside.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="ink-link font-semibold"
              >
                {link.label} ↗
              </a>
            ))}
          </p>
        </div>
        <div data-stage aria-hidden className="plate-stage">
          <img
            src={`/taken-apart/stills/${id}.webp`}
            alt=""
            width={1059}
            height={1286}
            loading="lazy"
            className="still-picture"
          />
        </div>
        <LayerNotes product={product} onLayer={onLayer} />
      </div>
    </article>
  )
}

function actionName({ live, replay }: Product) {
  if (live) return 'Use the live site here'
  return replay.kind === 'replay' ? 'Try the replay' : 'See the pictures'
}
