import { env } from '@/shared/config/env';
import type {
  KMAResponse,
  VilageFcstItem,
  UltraSrtNcstItem,
  UltraSrtFcstItem,
  MidTaItem,
  MidLandFcstItem,
} from '@/shared/types';

const BASE_URL = 'https://apis.data.go.kr/1360000';

interface FetchParams {
  nx?: number;
  ny?: number;
  regId?: string;
  base_date?: string;
  base_time?: string;
  tmFc?: string;
  numOfRows?: number;
  pageNo?: number;
}

async function fetchKMA<T>(
  endpoint: string,
  params: FetchParams
): Promise<KMAResponse<T>> {
  const url = new URL(`${BASE_URL}${endpoint}`);

  // serviceKey는 이미 URL-encoded 상태로 제공되므로 직접 추가
  // URLSearchParams.set()은 추가 인코딩을 하므로 사용하지 않음
  url.searchParams.set('dataType', 'JSON');
  url.searchParams.set('numOfRows', String(params.numOfRows || 1000));
  url.searchParams.set('pageNo', String(params.pageNo || 1));

  if (params.nx !== undefined) url.searchParams.set('nx', String(params.nx));
  if (params.ny !== undefined) url.searchParams.set('ny', String(params.ny));
  if (params.base_date) url.searchParams.set('base_date', params.base_date);
  if (params.base_time) url.searchParams.set('base_time', params.base_time);
  if (params.regId) url.searchParams.set('regId', params.regId);
  if (params.tmFc) url.searchParams.set('tmFc', params.tmFc);

  // serviceKey를 URL에 직접 추가 (이미 인코딩된 키를 다시 인코딩하지 않도록)
  const finalUrl = `${url.toString()}&serviceKey=${env.kmaApiKey}`;

  const response = await fetch(finalUrl);

  if (!response.ok) {
    throw new Error(`KMA API 요청 실패: ${response.status}`);
  }

  const data = await response.json();

  // API 응답 에러 체크
  if (data.response?.header?.resultCode !== '00') {
    throw new Error(
      `KMA API 오류: ${data.response?.header?.resultMsg || '알 수 없는 오류'}`
    );
  }

  return data;
}

/**
 * 초단기실황 조회
 * 매시간 정시+10분 이후 호출 가능
 */
export async function getUltraSrtNcst(
  nx: number,
  ny: number,
  base_date: string,
  base_time: string
): Promise<UltraSrtNcstItem[]> {
  const response = await fetchKMA<UltraSrtNcstItem>(
    '/VilageFcstInfoService_2.0/getUltraSrtNcst',
    { nx, ny, base_date, base_time }
  );
  return response.response.body.items.item;
}

/**
 * 초단기예보 조회
 * 매시간 30분+15분 이후 호출 가능 (6시간 예보)
 */
export async function getUltraSrtFcst(
  nx: number,
  ny: number,
  base_date: string,
  base_time: string
): Promise<UltraSrtFcstItem[]> {
  const response = await fetchKMA<UltraSrtFcstItem>(
    '/VilageFcstInfoService_2.0/getUltraSrtFcst',
    { nx, ny, base_date, base_time }
  );
  return response.response.body.items.item;
}

/**
 * 단기예보 조회
 * 02, 05, 08, 11, 14, 17, 20, 23시+10분 이후 호출 가능
 */
export async function getVilageFcst(
  nx: number,
  ny: number,
  base_date: string,
  base_time: string
): Promise<VilageFcstItem[]> {
  const response = await fetchKMA<VilageFcstItem>(
    '/VilageFcstInfoService_2.0/getVilageFcst',
    { nx, ny, base_date, base_time }
  );
  return response.response.body.items.item;
}

/**
 * 중기육상예보 조회
 */
export async function getMidLandFcst(
  regId: string,
  tmFc: string
): Promise<MidLandFcstItem[]> {
  const response = await fetchKMA<MidLandFcstItem>(
    '/MidFcstInfoService/getMidLandFcst',
    { regId, tmFc }
  );
  return response.response.body.items.item;
}

/**
 * 중기기온예보 조회
 */
export async function getMidTa(
  regId: string,
  tmFc: string
): Promise<MidTaItem[]> {
  const response = await fetchKMA<MidTaItem>(
    '/MidFcstInfoService/getMidTa',
    { regId, tmFc }
  );
  return response.response.body.items.item;
}
