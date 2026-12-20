// A time series as the charts draw it: shared timestamps (unix seconds) and one array of
// values per series, null where there is no point.

export type Unit = 'percent' | 'bytes' | 'bytes_per_second' | 'celsius' | 'count' | 'per_minute' | 'seconds'
export type Range = '1h' | '6h' | '24h' | '7d'

export interface TimeSeries {
  unit: Unit
  // Live ranges, or the longer ones of daily data.
  range: Range | '28d' | '90d'
  // Seconds between points. A day or more means one value per day: charts then say
  // dates, not times (timestamps at local midnight).
  step: number
  timestamps: number[]
  series: { name: string, values: (number | null)[] }[]
}
