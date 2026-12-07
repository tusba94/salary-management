import { formatMoney, toCents } from './money'

describe('money', () => {
  it('formats minor units in the given currency', () => {
    expect(formatMoney(123_456_00, 'USD')).toBe('$123,456')
  })
  it('parses decimal input to cents', () => {
    expect(toCents('1,234.5')).toBe(123450)
    expect(toCents('10')).toBe(1000)
  })
  it('rejects invalid input', () => {
    expect(toCents('abc')).toBeNull()
    expect(toCents('1.234')).toBeNull()
    expect(toCents('')).toBeNull()
  })
})
