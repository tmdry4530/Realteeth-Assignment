import { useQuery } from '@tanstack/react-query';
import {
  getUltraSrtNcst,
  getUltraSrtFcst,
  getVilageFcst,
  getMidLandFcst,
  getMidTa,
} from '@/shared/api/kma';
import {
  getUltraSrtNcstBaseTime,
  getUltraSrtFcstBaseTime,
  getVilageFcstBaseTime,
  getMidFcstTmFc,
} from '@/shared/api/kma/utils';
import { queryOptions } from '@/shared/config/query-options';
import { getMidLandCode, getMidTaCode } from '@/shared/lib/coordinate';
import { getSido } from '@/shared/lib/utils';
import type { GridCoordinate } from '@/shared/types';
import {
  transformUltraSrtNcst,
  transformUltraSrtFcst,
  transformVilageFcst,
  extractDailyForecast,
  transformMidTerm,
} from '../lib/transform';
import type { CurrentWeather, HourlyForecast, DailyForecast, MidTermForecast } from '../model/types';

/**
 * 초단기실황 조회 훅
 */
export function useCurrentWeather(coords: GridCoordinate | null) {
  return useQuery({
    queryKey: ['weather', 'current', coords?.nx, coords?.ny],
    queryFn: async (): Promise<CurrentWeather | null> => {
      if (!coords) return null;
      const { base_date, base_time } = getUltraSrtNcstBaseTime();
      const items = await getUltraSrtNcst(coords.nx, coords.ny, base_date, base_time);
      return transformUltraSrtNcst(items);
    },
    enabled: !!coords,
    ...queryOptions.ultraSrtNcst,
  });
}

/**
 * 초단기예보 조회 훅
 */
export function useUltraSrtForecast(coords: GridCoordinate | null) {
  return useQuery({
    queryKey: ['weather', 'ultraSrtFcst', coords?.nx, coords?.ny],
    queryFn: async (): Promise<HourlyForecast[]> => {
      if (!coords) return [];
      const { base_date, base_time } = getUltraSrtFcstBaseTime();
      const items = await getUltraSrtFcst(coords.nx, coords.ny, base_date, base_time);
      return transformUltraSrtFcst(items);
    },
    enabled: !!coords,
    ...queryOptions.ultraSrtFcst,
  });
}

/**
 * 단기예보 조회 훅
 */
export function useVilageForecast(coords: GridCoordinate | null) {
  return useQuery({
    queryKey: ['weather', 'vilageFcst', coords?.nx, coords?.ny],
    queryFn: async (): Promise<{ hourly: HourlyForecast[]; daily: DailyForecast[] }> => {
      if (!coords) return { hourly: [], daily: [] };
      const { base_date, base_time } = getVilageFcstBaseTime();
      const items = await getVilageFcst(coords.nx, coords.ny, base_date, base_time);
      return {
        hourly: transformVilageFcst(items),
        daily: extractDailyForecast(items),
      };
    },
    enabled: !!coords,
    ...queryOptions.vilageFcst,
  });
}

/**
 * 중기예보 조회 훅
 */
export function useMidTermForecast(address: string | null) {
  const sido = address ? getSido(address) : null;

  return useQuery({
    queryKey: ['weather', 'midTerm', sido],
    queryFn: async (): Promise<MidTermForecast[]> => {
      if (!sido) return [];
      const tmFc = getMidFcstTmFc();
      const landCode = getMidLandCode(sido);
      const taCode = getMidTaCode(sido);

      const [landItems, taItems] = await Promise.all([
        getMidLandFcst(landCode, tmFc),
        getMidTa(taCode, tmFc),
      ]);

      return transformMidTerm(taItems, landItems);
    },
    enabled: !!sido,
    ...queryOptions.midFcst,
  });
}

/**
 * 통합 날씨 데이터 훅
 */
export function useWeatherData(coords: GridCoordinate | null, address: string | null) {
  const currentQuery = useCurrentWeather(coords);
  const ultraSrtQuery = useUltraSrtForecast(coords);
  const vilageQuery = useVilageForecast(coords);
  const midTermQuery = useMidTermForecast(address);

  const isLoading =
    currentQuery.isLoading ||
    ultraSrtQuery.isLoading ||
    vilageQuery.isLoading ||
    midTermQuery.isLoading;

  const isError =
    currentQuery.isError || ultraSrtQuery.isError || vilageQuery.isError || midTermQuery.isError;

  const error =
    currentQuery.error || ultraSrtQuery.error || vilageQuery.error || midTermQuery.error;

  // 시간별 예보 병합 (초단기 우선, 단기로 보완)
  const mergedHourly = mergeHourlyForecasts(
    ultraSrtQuery.data || [],
    vilageQuery.data?.hourly || []
  );

  return {
    current: currentQuery.data,
    hourly: mergedHourly,
    daily: vilageQuery.data?.daily || [],
    midTerm: midTermQuery.data || [],
    isLoading,
    isError,
    error,
    refetch: () => {
      currentQuery.refetch();
      ultraSrtQuery.refetch();
      vilageQuery.refetch();
      midTermQuery.refetch();
    },
  };
}

/**
 * 초단기예보와 단기예보 병합
 */
function mergeHourlyForecasts(
  ultraSrt: HourlyForecast[],
  vilage: HourlyForecast[]
): HourlyForecast[] {
  const merged = new Map<string, HourlyForecast>();

  // 단기예보 먼저 추가
  for (const item of vilage) {
    merged.set(item.dateTime, item);
  }

  // 초단기예보로 덮어쓰기 (더 최신)
  for (const item of ultraSrt) {
    merged.set(item.dateTime, { ...merged.get(item.dateTime), ...item });
  }

  return Array.from(merged.values())
    .sort((a, b) => (a.dateTime > b.dateTime ? 1 : -1))
    .slice(0, 24); // 24시간만
}
