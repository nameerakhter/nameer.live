import type { Mail } from '../mail-parts'

export type PaperSound = 'crisp' | 'thin' | 'kraft' | 'map'

const PAPERS: Record<string, PaperSound> = {
  Parcel: 'kraft',
  'Book post': 'kraft',
  'Folded map': 'map',
  'Sample packet': 'map',
  'Inland letter': 'thin',
  'Stamp booklet': 'thin',
}

export const paperSound = ({ form }: Mail) => PAPERS[form] ?? 'crisp'

export const liftSound = ({ form }: Mail) =>
  form === 'Parcel' ? 'string' : 'lift'
