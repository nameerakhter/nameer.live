import { type Product, SHARES } from './product-data'

type LayerNotesProps = {
  product: Product
  onLayer?: (layer: number) => void
}

export function LayerNotes({ product, onLayer }: LayerNotesProps) {
  const { layers, reply } = product
  const end = layers.filter(({ aside }) => !aside).length - 1

  return (
    <ol data-notes className="notes">
      {layers.map((layer, i) => (
        <li key={layer.name} data-note className="note">
          <span aria-hidden className="note-line" />
          <button
            type="button"
            disabled={!onLayer}
            onClick={() => onLayer?.(i)}
            className="note-name font-display"
          >
            {layer.name}
          </button>
          {layer.share && (
            <span
              className={`note-share ${layer.share === 'other' ? 'pencilled' : ''}`}
            >
              {SHARES[layer.share]}
            </span>
          )}
          <span className="note-text">
            {layer.text}
            {i === end && reply && ` ${reply}`}
          </span>
        </li>
      ))}
    </ol>
  )
}
