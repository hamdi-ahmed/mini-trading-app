import type { LocalizationDictionary } from '../types'

const heatmap = {
  title: 'Market heatmap',
  description:
    'Explore price changes across the displayed stocks. Select a tile for stock details.',
  legend:
    'Equal-size tiles. Green: positive change · Red: negative change · Gray: flat or unavailable. Prices retain their source labels.',
} as const satisfies LocalizationDictionary

export default heatmap
