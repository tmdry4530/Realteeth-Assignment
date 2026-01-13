const DEVICE_ID_KEY = 'weather_app_device_id';

/**
 * 디바이스 ID 가져오기 (없으면 생성)
 */
export function getDeviceId(): string {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);

  if (!deviceId) {
    deviceId = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }

  return deviceId;
}

/**
 * 디바이스 ID 존재 여부 확인
 */
export function hasDeviceId(): boolean {
  return localStorage.getItem(DEVICE_ID_KEY) !== null;
}

/**
 * 디바이스 ID 재생성 (데이터 초기화 시)
 */
export function regenerateDeviceId(): string {
  const newId = crypto.randomUUID();
  localStorage.setItem(DEVICE_ID_KEY, newId);
  return newId;
}
