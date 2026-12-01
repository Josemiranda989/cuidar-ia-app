import { describe, expect, it } from 'vitest';
import { addDays, formatDate, formatDias, toLocalISODate, weekdayOf } from './date.js';

describe('date utils', () => {
  it('toLocalISODate usa la fecha local, no UTC', () => {
    // 23:30 local del 31/12: en UTC-3 toISOString() ya diría 1/1.
    expect(toLocalISODate(new Date(2026, 11, 31, 23, 30))).toBe('2026-12-31');
  });

  it('addDays cruza fin de mes y de año', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('weekdayOf usa 0 = domingo', () => {
    expect(weekdayOf('2026-11-29')).toBe(0);
    expect(weekdayOf('2026-12-01')).toBe(2);
  });

  it('formatDate pasa a DD/MM/AAAA y tolera vacío', () => {
    expect(formatDate('2025-01-31')).toBe('31/01/2025');
    expect(formatDate('')).toBe('');
  });

  it('formatDias resume la semana completa', () => {
    expect(formatDias([0, 1, 2, 3, 4, 5, 6])).toBe('Todos los días');
    expect(formatDias([1, 3, 5])).toBe('Lun, Mié, Vie');
  });
});
