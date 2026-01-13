import koreaDistricts from '@/shared/data/korea_districts.json';
import { gridCoordinates, getGridCoordinate } from '@/shared/lib/coordinate';
import type { Location } from '@/shared/types';

export interface SearchResult {
  address: string;
  displayName: string;
  location: Location;
}

/**
 * 지역 검색
 * 시/도, 시/군/구, 동 단위 모두 검색 가능
 */
export function searchLocations(query: string): SearchResult[] {
  if (!query || query.trim().length < 1) {
    return [];
  }

  const normalizedQuery = query.trim().toLowerCase();
  const results: SearchResult[] = [];

  // korea_districts.json에서 검색
  for (const address of koreaDistricts) {
    const parts = address.split('-');
    const lastPart = parts[parts.length - 1].toLowerCase();
    const fullAddress = address.toLowerCase();

    // 마지막 부분(동/구/시) 또는 전체 주소에서 검색
    if (lastPart.includes(normalizedQuery) || fullAddress.includes(normalizedQuery)) {
      const coords = getGridCoordinate(address);
      if (coords) {
        results.push({
          address,
          displayName: formatDisplayName(address),
          location: {
            address,
            nx: coords.nx,
            ny: coords.ny,
          },
        });
      }
    }

    // 최대 50개 결과 제한
    if (results.length >= 50) break;
  }

  return results;
}

/**
 * 주소를 표시용 이름으로 변환
 * "서울특별시-강남구-역삼동" → "역삼동 (서울 강남구)"
 */
function formatDisplayName(address: string): string {
  const parts = address.split('-');

  if (parts.length === 1) {
    return parts[0];
  }

  if (parts.length === 2) {
    const sido = shortenSido(parts[0]);
    return `${parts[1]} (${sido})`;
  }

  // 3단계: 동 (시/도 구/군)
  const sido = shortenSido(parts[0]);
  return `${parts[2]} (${sido} ${parts[1]})`;
}

/**
 * 시/도 이름 축약
 */
function shortenSido(sido: string): string {
  const shortNames: Record<string, string> = {
    서울특별시: '서울',
    부산광역시: '부산',
    대구광역시: '대구',
    인천광역시: '인천',
    광주광역시: '광주',
    대전광역시: '대전',
    울산광역시: '울산',
    세종특별자치시: '세종',
    경기도: '경기',
    강원특별자치도: '강원',
    충청북도: '충북',
    충청남도: '충남',
    전북특별자치도: '전북',
    전라남도: '전남',
    경상북도: '경북',
    경상남도: '경남',
    제주특별자치도: '제주',
  };

  return shortNames[sido] || sido;
}

/**
 * 모든 시/도 목록 반환
 */
export function getAllSidos(): string[] {
  return Object.keys(gridCoordinates).filter((addr) => !addr.includes('-'));
}
