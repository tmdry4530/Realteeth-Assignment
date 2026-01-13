import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Tailwind CSS 클래스 병합 유틸리티
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 숫자를 온도 문자열로 변환
 */
export function formatTemperature(temp: number | string): string {
  const numTemp = typeof temp === 'string' ? parseFloat(temp) : temp;
  return `${Math.round(numTemp)}°`;
}

/**
 * 시간 문자열 포맷 (HHMM → HH:MM 또는 HH시)
 */
export function formatTimeString(time: string, format: 'colon' | 'korean' = 'korean'): string {
  const hour = time.substring(0, 2);
  const minute = time.substring(2, 4);

  if (format === 'colon') {
    return `${hour}:${minute}`;
  }
  return `${parseInt(hour)}시`;
}

/**
 * 날짜 문자열 포맷 (YYYYMMDD → MM/DD 또는 M월 D일)
 */
export function formatDateString(date: string, format: 'slash' | 'korean' = 'korean'): string {
  const month = date.substring(4, 6);
  const day = date.substring(6, 8);

  if (format === 'slash') {
    return `${month}/${day}`;
  }
  return `${parseInt(month)}월 ${parseInt(day)}일`;
}

/**
 * 주소에서 표시용 짧은 이름 추출
 * "서울특별시-강남구-역삼동" → "역삼동"
 * "서울특별시-강남구" → "강남구"
 */
export function getShortLocationName(address: string): string {
  const parts = address.split('-');
  return parts[parts.length - 1];
}

/**
 * 주소에서 시/도 추출
 */
export function getSido(address: string): string {
  return address.split('-')[0];
}

/**
 * 배열을 청크로 분할
 */
export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * 딜레이 유틸리티
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
