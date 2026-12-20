// A time series as the charts draw it: shared timestamps (unix seconds) and one array of
// values per series, null where there is no point.

export type Unit = 'percent' | 'bytes' | 'bytes_per_second' | 'celsius' | 'count' | 'per_minute' | 'seconds'
export type Range = '1h' | '6h' | '24h' | '7d'

export interface TimeSeries {
  unit: Unit
  range: Range
  step: number
  timestamps: number[]
  series: { name: string, values: (number | null)[] }[]
}
