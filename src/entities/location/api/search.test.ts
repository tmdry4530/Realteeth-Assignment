import { describe, it, expect } from 'vitest';
import { searchLocations, getAllSidos } from './search';

describe('searchLocations', () => {
  it('should return empty array for empty query', () => {
    expect(searchLocations('')).toEqual([]);
    expect(searchLocations('   ')).toEqual([]);
  });

  it('should find Seoul districts', () => {
    const results = searchLocations('강남');
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((r) => r.address.includes('강남'))).toBe(true);
  });

  it('should find by dong name', () => {
    const results = searchLocations('역삼');
    expect(results.length).toBeGreaterThan(0);
  });

  it('should limit results to 50', () => {
    const results = searchLocations('동');
    expect(results.length).toBeLessThanOrEqual(50);
  });

  it('should include grid coordinates in results', () => {
    const results = searchLocations('서울');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].location.nx).toBeDefined();
    expect(results[0].location.ny).toBeDefined();
  });
});

describe('getAllSidos', () => {
  it('should return all sidos', () => {
    const sidos = getAllSidos();
    expect(sidos.length).toBeGreaterThan(0);
    expect(sidos).toContain('서울특별시');
    expect(sidos).toContain('경기도');
    expect(sidos).toContain('부산광역시');
  });
});
