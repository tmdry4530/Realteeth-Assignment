import type { Location } from '@/shared/types';

// 기본 위치 (서울시청)
export const DEFAULT_LOCATION: Location = {
  address: '서울특별시-중구',
  nx: 60,
  ny: 127,
};

// 즐겨찾기 최대 개수
export const MAX_FAVORITES = 6;

// 반응형 breakpoints
export const BREAKPOINTS = {
  mobile: 768,
  tablet: 1024,
  desktop: 1440,
} as const;

// 날씨 상태 코드
export const SKY_STATUS = {
  CLEAR: 1,
  MOSTLY_CLOUDY: 3,
  CLOUDY: 4,
} as const;

// 강수 형태 코드 (단기예보)
export const PTY_SHORT = {
  NONE: 0,
  RAIN: 1,
  RAIN_SNOW: 2,
  SNOW: 3,
  SHOWER: 4,
} as const;

// 강수 형태 코드 (초단기예보)
export const PTY_ULTRA = {
  NONE: 0,
  RAIN: 1,
  RAIN_SNOW: 2,
  SNOW: 3,
  DRIZZLE: 5,
  DRIZZLE_SNOW: 6,
  SNOW_FLURRY: 7,
} as const;

// 날씨 텍스트 매핑
export const SKY_TEXT: Record<number, string> = {
  1: '맑음',
  3: '구름많음',
  4: '흐림',
};

export const PTY_TEXT: Record<number, string> = {
  0: '',
  1: '비',
  2: '비/눈',
  3: '눈',
  4: '소나기',
  5: '빗방울',
  6: '빗방울눈날림',
  7: '눈날림',
};
