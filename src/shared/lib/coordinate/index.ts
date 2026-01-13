import type { GridCoordinate } from '@/shared/types';
import { gridCoordinates } from './grid-data';
import { midLandCodes, midTaCodes } from './mid-term-codes';

export { gridCoordinates } from './grid-data';
export { midLandCodes, midTaCodes } from './mid-term-codes';

/**
 * 주소에서 격자좌표 조회
 * 동 단위가 없으면 시/군/구 좌표 사용
 * 시/군/구도 없으면 시/도 좌표 사용
 */
export function getGridCoordinate(address: string): GridCoordinate | null {
  // 정확한 주소 매칭
  if (gridCoordinates[address]) {
    return gridCoordinates[address];
  }

  // 동 단위 제거 후 시도
  const parts = address.split('-');
  if (parts.length === 3) {
    const sigunguAddress = `${parts[0]}-${parts[1]}`;
    if (gridCoordinates[sigunguAddress]) {
      return gridCoordinates[sigunguAddress];
    }
  }

  // 시/도 단위로 시도
  if (parts.length >= 1) {
    const sidoAddress = parts[0];
    if (gridCoordinates[sidoAddress]) {
      return gridCoordinates[sidoAddress];
    }
  }

  return null;
}

/**
 * 위경도 → 격자좌표 변환 (Geolocation API 결과용)
 * 기상청 제공 변환 공식 사용
 */
export function latLonToGrid(lat: number, lon: number): GridCoordinate {
  const RE = 6371.00877;
  const GRID = 5.0;
  const SLAT1 = 30.0;
  const SLAT2 = 60.0;
  const OLON = 126.0;
  const OLAT = 38.0;
  const XO = 43;
  const YO = 136;

  const DEGRAD = Math.PI / 180.0;

  const re = RE / GRID;
  const slat1 = SLAT1 * DEGRAD;
  const slat2 = SLAT2 * DEGRAD;
  const olon = OLON * DEGRAD;
  const olat = OLAT * DEGRAD;

  let sn = Math.tan(Math.PI * 0.25 + slat2 * 0.5) / Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sn = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);
  let sf = Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sf = (Math.pow(sf, sn) * Math.cos(slat1)) / sn;
  let ro = Math.tan(Math.PI * 0.25 + olat * 0.5);
  ro = (re * sf) / Math.pow(ro, sn);

  let ra = Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5);
  ra = (re * sf) / Math.pow(ra, sn);
  let theta = lon * DEGRAD - olon;
  if (theta > Math.PI) theta -= 2.0 * Math.PI;
  if (theta < -Math.PI) theta += 2.0 * Math.PI;
  theta *= sn;

  const nx = Math.floor(ra * Math.sin(theta) + XO + 0.5);
  const ny = Math.floor(ro - ra * Math.cos(theta) + YO + 0.5);

  return { nx, ny };
}

/**
 * 시/도에서 중기예보 구역코드 조회
 */
export function getMidLandCode(sido: string): string {
  return midLandCodes[sido] || '11B00000'; // 기본값: 수도권
}

/**
 * 시/도에서 중기기온예보 구역코드 조회
 */
export function getMidTaCode(sido: string): string {
  return midTaCodes[sido] || '11B10101'; // 기본값: 서울
}
