import { Dimensions } from 'react-native'

const { width, height } = Dimensions.get('window')

export const W = width
export const H = height

/** Percentagem da largura */
export const wp = (pct: number) => (width  * pct) / 100
/** Percentagem da altura */
export const hp = (pct: number) => (height * pct) / 100
/** Percentagem da menor dimensão (bom para fontes) */
const minDim = Math.min(width, height)
export const fp = (pct: number) => (minDim * pct) / 100
