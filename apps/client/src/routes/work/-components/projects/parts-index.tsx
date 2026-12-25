import { BENCH_PAPER, type Product, productAnchor } from './product-data'
import { bench } from './sound/world'

type PartsIndexProps = {
  products: readonly Product[]
}

export function PartsIndex({ products }: PartsIndexProps) {
  return (
    <div
      data-page="index"
      ref={bench.attach}
      className="page index-page relative"
      style={{ '--paper': BENCH_PAPER }}
    >
      <div
        data-frame
        className="index-grid pointer-events-none relative *:pointer-events-auto"
      >
        <div className="index-text">
          <h1
            id="projects-title"
            className="font-display text-[2.3rem]/[1.02] text-balance md:text-[clamp(2.6rem,4vw,4rem)]"
          >
            Nine products, taken apart
          </h1>
          <p className="mt-3 max-w-[46ch] text-base/snug md:text-lg/normal">
            Scroll, and the real screen lifts off. The runner is your tap.
            Follow it down to see what happens next.
          </p>
          <Legend />
        </div>
        <div
          data-stage
          aria-hidden
          className="index-stage pointer-events-none!"
        >
          <img
            src="/taken-apart/stills/index.webp"
            alt=""
            width={1310}
            height={896}
            fetchPriority="high"
            className="still-picture"
          />
        </div>
        <ol className="index-list">
          {products.map((product) => (
            <li key={product.id}>
              <a
                data-row
                href={`#${productAnchor(product.id)}`}
                className="index-row"
              >
                <span className="font-display text-lg/tight md:text-xl/tight">
                  {product.title}
                </span>
                <span className="text-sm/snug md:text-[15px]/snug">
                  {product.line}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function Legend() {
  return (
    <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium md:text-base lg:flex-col">
      <span className="flex items-center gap-2">
        <Swatch className="fill-paper-lamp" />
        Full colour: what I built or worked on
      </span>
      <span className="flex items-center gap-2">
        <Swatch className="fill-none opacity-55" />
        Pencil: what is around it
      </span>
    </p>
  )
}

function Swatch({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 34 22"
      aria-hidden
      className={`h-5 w-8 shrink-0 stroke-ink stroke-2 ${className}`}
      strokeLinejoin="round"
    >
      <path d="M2.4 13.2 12.6 3.1l19 3.4-10.4 10.6Z" />
      <path d="m2.4 13.2.4 3.6 18.6 3.6 10.3-10.4-.1-3.5L21.2 17.1Z" />
      <path d="m21.2 17.1.2 3.3" />
    </svg>
  )
}
