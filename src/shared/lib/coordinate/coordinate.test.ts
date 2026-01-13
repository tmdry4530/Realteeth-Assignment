import { describe, it, expect } from 'vitest';
import { latLonToGrid, getGridCoordinate, getMidLandCode, getMidTaCode } from './index';

describe('latLonToGrid', () => {
  it('should convert Seoul coordinates to grid', () => {
    // 서울시청 좌표: 37.5665, 126.9780
    const result = latLonToGrid(37.5665, 126.978);
    expect(result.nx).toBe(60);
    expect(result.ny).toBe(127);
  });

  it('should convert Busan coordinates to grid', () => {
    // 부산시청 좌표: 35.1796, 129.0756
    const result = latLonToGrid(35.1796, 129.0756);
    expect(result.nx).toBe(98);
    expect(result.ny).toBe(76);
  });
});

describe('getGridCoordinate', () => {
  it('should return coordinates for exact address', () => {
    const result = getGridCoordinate('서울특별시');
    expect(result).not.toBeNull();
    expect(result?.nx).toBe(60);
    expect(result?.ny).toBe(127);
  });

  it('should fallback to sigungu if dong not found', () => {
    const result = getGridCoordinate('서울특별시-강남구-없는동');
    expect(result).not.toBeNull();
  });

  it('should return null for non-existent location', () => {
    const result = getGridCoordinate('없는지역');
    expect(result).toBeNull();
  });
});

describe('getMidLandCode', () => {
  it('should return correct code for Seoul', () => {
    expect(getMidLandCode('서울특별시')).toBe('11B00000');
  });

  it('should return correct code for Busan', () => {
    expect(getMidLandCode('부산광역시')).toBe('11H20000');
  });

  it('should return default for unknown', () => {
    expect(getMidLandCode('없는지역')).toBe('11B00000');
  });
});

describe('getMidTaCode', () => {
  it('should return correct code for Seoul', () => {
    expect(getMidTaCode('서울특별시')).toBe('11B10101');
  });

  it('should return correct code for Busan', () => {
    expect(getMidTaCode('부산광역시')).toBe('11H20101');
  });
});
