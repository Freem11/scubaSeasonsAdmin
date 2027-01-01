import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { debounce } from './debounce';
import readableDate from './readableDate';
import revertedDate from './revertedDate';

describe('readableDate', () => {
  it('writes a year-month-day date as month name, day, year', () => {
    expect(readableDate('2025-01-05')).toBe('January 5, 2025');
  });

  it('keeps the last day of a year (no shift from the time zone)', () => {
    expect(readableDate('2024-12-31')).toBe('December 31, 2024');
  });

  it('keeps the leap day', () => {
    expect(readableDate('2024-02-29')).toBe('February 29, 2024');
  });
});

describe('revertedDate', () => {
  it('writes a month name, day, year date as year-month-day', () => {
    expect(revertedDate('January 5, 2025')).toBe('2025-01-05');
  });

  it.each(['2025-01-01', '2024-02-29', '2024-12-31'])(
    'gives back %s after readableDate (the sea life photo form uses the pair)',
    (date) => {
      expect(revertedDate(readableDate(date))).toBe(date);
    },
  );

  it('throws on a text that is not a date', () => {
    expect(() => revertedDate('not a date')).toThrow(RangeError);
  });
});

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not call the function before the delay', () => {
    const func = vi.fn();
    const debounced = debounce(func, 300);

    debounced();
    vi.advanceTimersByTime(299);

    expect(func).not.toHaveBeenCalled();
  });

  it('calls the function one time after the delay, with the arguments', () => {
    const func = vi.fn<(text: string, page: number) => void>();
    const debounced = debounce(func, 300);

    debounced('manta', 2);
    vi.advanceTimersByTime(300);

    expect(func).toHaveBeenCalledTimes(1);
    expect(func).toHaveBeenCalledWith('manta', 2);
  });

  it('calls the function one time for a burst of calls, with the last arguments', () => {
    const func = vi.fn<(text: string) => void>();
    const debounced = debounce(func, 300);

    debounced('m');
    vi.advanceTimersByTime(200);
    debounced('ma');
    vi.advanceTimersByTime(200);
    debounced('man');
    vi.advanceTimersByTime(300);

    expect(func).toHaveBeenCalledTimes(1);
    expect(func).toHaveBeenCalledWith('man');
  });
});
