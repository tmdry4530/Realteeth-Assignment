/**
 * 기상청 API 호출용 날짜/시간 유틸리티
 */

/**
 * 현재 시간 기준 초단기실황 base_date, base_time 계산
 * 매시 정시 발표, 10분 후 API 제공
 */
export function getUltraSrtNcstBaseTime(): { base_date: string; base_time: string } {
  const now = new Date();
  const minute = now.getMinutes();

  // 10분 이전이면 이전 시간 사용
  if (minute < 10) {
    now.setHours(now.getHours() - 1);
  }

  return {
    base_date: formatDate(now),
    base_time: formatTime(now.getHours(), 0),
  };
}

/**
 * 현재 시간 기준 초단기예보 base_date, base_time 계산
 * 매시 30분 발표, 45분 후 API 제공
 */
export function getUltraSrtFcstBaseTime(): { base_date: string; base_time: string } {
  const now = new Date();
  const minute = now.getMinutes();

  // 45분 이전이면 이전 시간 사용
  if (minute < 45) {
    now.setHours(now.getHours() - 1);
  }

  return {
    base_date: formatDate(now),
    base_time: formatTime(now.getHours(), 30),
  };
}

/**
 * 현재 시간 기준 단기예보 base_date, base_time 계산
 * 02, 05, 08, 11, 14, 17, 20, 23시 발표, 10분 후 API 제공
 */
export function getVilageFcstBaseTime(): { base_date: string; base_time: string } {
  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();

  // 발표 시간 목록
  const baseTimes = [2, 5, 8, 11, 14, 17, 20, 23];

  // 현재 시간에서 가장 최근 발표 시간 찾기
  let baseHour = baseTimes[0];
  let baseDate = new Date(now);

  for (let i = baseTimes.length - 1; i >= 0; i--) {
    const bt = baseTimes[i];
    if (hour > bt || (hour === bt && minute >= 10)) {
      baseHour = bt;
      break;
    }
    if (i === 0) {
      // 02:10 이전이면 전날 23시 사용
      baseHour = 23;
      baseDate.setDate(baseDate.getDate() - 1);
    }
  }

  return {
    base_date: formatDate(baseDate),
    base_time: formatTime(baseHour, 0),
  };
}

/**
 * 현재 시간 기준 중기예보 tmFc 계산
 * 06시, 18시 발표
 */
export function getMidFcstTmFc(): string {
  const now = new Date();
  const hour = now.getHours();

  // 06시 이전이면 전날 18시
  if (hour < 6) {
    now.setDate(now.getDate() - 1);
    return formatDate(now) + '1800';
  }
  // 18시 이전이면 당일 06시
  if (hour < 18) {
    return formatDate(now) + '0600';
  }
  // 18시 이후면 당일 18시
  return formatDate(now) + '1800';
}

/**
 * Date를 YYYYMMDD 형식으로 변환
 */
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * 시/분을 HHMM 형식으로 변환
 */
export function formatTime(hour: number, minute: number): string {
  return String(hour).padStart(2, '0') + String(minute).padStart(2, '0');
}

/**
 * YYYYMMDD 형식을 Date로 변환
 */
export function parseDate(dateStr: string): Date {
  const year = parseInt(dateStr.substring(0, 4));
  const month = parseInt(dateStr.substring(4, 6)) - 1;
  const day = parseInt(dateStr.substring(6, 8));
  return new Date(year, month, day);
}

/**
 * HHMM 형식을 시간으로 변환
 */
export function parseTime(timeStr: string): { hour: number; minute: number } {
  return {
    hour: parseInt(timeStr.substring(0, 2)),
    minute: parseInt(timeStr.substring(2, 4)),
  };
}
