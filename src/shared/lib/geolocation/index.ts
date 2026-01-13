import type { GridCoordinate } from '@/shared/types';
import { latLonToGrid } from '@/shared/lib/coordinate';

export interface GeolocationResult {
  latitude: number;
  longitude: number;
  grid: GridCoordinate;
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
