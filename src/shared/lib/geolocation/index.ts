import type { GridCoordinate } from '@/shared/types';
import { latLonToGrid } from '@/shared/lib/coordinate';
import { env } from '@/shared/config';

export interface GeolocationResult {
  latitude: number;
  longitude: number;
  grid: GridCoordinate;
  address?: string;
}

export interface GeolocationError {
  code: number;
  message: string;
}

/**
 * 사용자 현재 위치 가져오기
 */
export function getCurrentPosition(): Promise<GeolocationResult> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({
        code: 0,
        message: '이 브라우저에서는 위치 서비스를 지원하지 않습니다.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const grid = latLonToGrid(latitude, longitude);

        resolve({
          latitude,
          longitude,
          grid,
        });
      },
      (error) => {
        const messages: Record<number, string> = {
          1: '위치 접근 권한이 거부되었습니다.',
          2: '위치 정보를 가져올 수 없습니다.',
          3: '위치 요청 시간이 초과되었습니다.',
        };

        reject({
          code: error.code,
          message: messages[error.code] || '알 수 없는 오류가 발생했습니다.',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5분간 캐시
      }
    );
  });
}

/**
 * 위치 권한 상태 확인
 */
export async function checkGeolocationPermission(): Promise<PermissionState> {
  if (!navigator.permissions) {
    return 'prompt';
  }

  try {
    const result = await navigator.permissions.query({ name: 'geolocation' });
    return result.state;
  } catch {
    return 'prompt';
  }
}

/**
 * Kakao 역지오코딩 API 응답 타입
 */
interface KakaoReverseGeocodeResponse {
  documents: Array<{
    address: {
      address_name: string;
      region_1depth_name: string; // 시/도
      region_2depth_name: string; // 시/군/구
      region_3depth_name: string; // 동/읍/면
    } | null;
    road_address: {
      address_name: string;
      region_1depth_name: string;
      region_2depth_name: string;
      region_3depth_name: string;
    } | null;
  }>;
}

/**
 * 위경도 → 주소 변환 (Kakao 역지오코딩)
 * @param lat 위도
 * @param lon 경도
 * @returns 주소 문자열 (예: "서울특별시 강남구 역삼동")
 */
export async function reverseGeocode(lat: number, lon: number): Promise<string | null> {
  const apiKey = env.kakaoRestApiKey;

  if (!apiKey) {
    console.warn('Kakao REST API key is not configured');
    return null;
  }

  try {
    const response = await fetch(
      `https://dapi.kakao.com/v2/local/geo/coord2address.json?x=${lon}&y=${lat}`,
      {
        headers: {
          Authorization: `KakaoAK ${apiKey}`,
        },
      }
    );

    if (!response.ok) {
      console.error('Kakao API error:', response.status);
      return null;
    }

    const data: KakaoReverseGeocodeResponse = await response.json();

    if (data.documents.length === 0) {
      return null;
    }

    const doc = data.documents[0];
    const address = doc.address;

    if (address) {
      // "서울특별시 강남구 역삼동" 형태로 반환
      return `${address.region_1depth_name} ${address.region_2depth_name} ${address.region_3depth_name}`.trim();
    }

    return null;
  } catch (error) {
    console.error('Reverse geocoding failed:', error);
    return null;
  }
}
