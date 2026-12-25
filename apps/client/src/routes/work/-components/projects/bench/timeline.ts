import { clamp } from '../../../../-components/story/math'
import type { Product } from '../product-data'

export const LIFTED = 0.17
export const SETTLED = 0.85
const DONE = 0.82

const lastStop = ({ layers }: Product) =>
  layers.filter(({ aside }) => !aside).length - 1

export function travelled(product: Product, progress: number) {
  return clamp((progress - LIFTED) / (DONE - LIFTED)) * (lastStop(product) + 1)
}

export function progressOfLayer(product: Product, layer: number) {
  const last = lastStop(product)
  const step = layer > last ? last + 0.7 : Math.max(0, layer - 0.12)
  return LIFTED + (step / (last + 1)) * (DONE - LIFTED)
}

export function layerAt(product: Product, step: number) {
  const last = lastStop(product)
  if (step > last + 0.08 && product.layers.length > last + 1) return last + 1
  return Math.min(last, Math.ceil(step - 0.02))
}
