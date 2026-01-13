import { describe, it, expect } from 'vitest';
import {
  cn,
  formatTemperature,
  formatTimeString,
  formatDateString,
  getShortLocationName,
  getSido,
} from './index';

describe('cn', () => {
  it('should merge class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('should handle conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
  });

  it('should merge Tailwind classes properly', () => {
    expect(cn('p-4', 'p-6')).toBe('p-6');
  });
});

describe('formatTemperature', () => {
  it('should format number temperature', () => {
    expect(formatTemperature(25)).toBe('25°');
    expect(formatTemperature(25.7)).toBe('26°');
    expect(formatTemperature(-3.2)).toBe('-3°');
  });

  it('should format string temperature', () => {
    expect(formatTemperature('25.5')).toBe('26°');
  });
});

describe('formatTimeString', () => {
  it('should format time in Korean', () => {
    expect(formatTimeString('1400')).toBe('14시');
    expect(formatTimeString('0900')).toBe('9시');
  });

  it('should format time with colon', () => {
    expect(formatTimeString('1430', 'colon')).toBe('14:30');
  });
});

describe('formatDateString', () => {
  it('should format date in Korean', () => {
    expect(formatDateString('20240115')).toBe('1월 15일');
  });

  it('should format date with slash', () => {
    expect(formatDateString('20240115', 'slash')).toBe('01/15');
  });
});

describe('getShortLocationName', () => {
  it('should extract last part of address', () => {
    expect(getShortLocationName('서울특별시-강남구-역삼동')).toBe('역삼동');
    expect(getShortLocationName('서울특별시-강남구')).toBe('강남구');
    expect(getShortLocationName('서울특별시')).toBe('서울특별시');
  });
});

describe('getSido', () => {
  it('should extract sido from address', () => {
    expect(getSido('서울특별시-강남구-역삼동')).toBe('서울특별시');
    expect(getSido('경기도-수원시-팔달구')).toBe('경기도');
  });
});
