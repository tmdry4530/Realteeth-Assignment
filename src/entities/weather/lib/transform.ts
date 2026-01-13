import type {
  VilageFcstItem,
  UltraSrtNcstItem,
  UltraSrtFcstItem,
  MidTaItem,
  MidLandFcstItem,
} from '@/shared/types';
import type {
  CurrentWeather,
  HourlyForecast,
  DailyForecast,
  MidTermForecast,
} from '../model/types';

/**
 * 초단기실황 데이터를 CurrentWeather로 변환
 */
export function transformUltraSrtNcst(items: UltraSrtNcstItem[]): CurrentWeather | null {
  if (!items || items.length === 0) return null;

  const data: Partial<CurrentWeather> = {};

  for (const item of items) {
    switch (item.category) {
      case 'T1H':
        data.temperature = parseFloat(item.obsrValue);
        break;
      case 'REH':
        data.humidity = parseInt(item.obsrValue);
        break;
      case 'WSD':
        data.windSpeed = parseFloat(item.obsrValue);
        break;
      case 'VEC':
        data.windDirection = parseInt(item.obsrValue);
        break;
      case 'RN1':
        data.precipitation = parseFloat(item.obsrValue);
        break;
      case 'PTY':
        data.precipitationType = parseInt(item.obsrValue);
        break;
    }
  }

  if (items.length > 0) {
    data.observedAt = items[0].baseDate + items[0].baseTime;
  }

  return data as CurrentWeather;
}

/**
 * 초단기예보 데이터를 HourlyForecast 배열로 변환
 */
export function transformUltraSrtFcst(items: UltraSrtFcstItem[]): HourlyForecast[] {
  if (!items || items.length === 0) return [];

  // 시간별로 그룹핑
  const grouped: Record<string, Partial<HourlyForecast>> = {};

  for (const item of items) {
    const key = item.fcstDate + item.fcstTime;
    if (!grouped[key]) {
      grouped[key] = { dateTime: key };
    }

    switch (item.category) {
      case 'T1H':
        grouped[key].temperature = parseFloat(item.fcstValue);
        break;
      case 'SKY':
        grouped[key].sky = parseInt(item.fcstValue);
        break;
      case 'PTY':
        grouped[key].precipitationType = parseInt(item.fcstValue);
        break;
      case 'REH':
        grouped[key].humidity = parseInt(item.fcstValue);
        break;
    }
  }

  return Object.values(grouped)
    .filter((h) => h.temperature !== undefined)
    .sort((a, b) => (a.dateTime! > b.dateTime! ? 1 : -1)) as HourlyForecast[];
}

/**
 * 단기예보 데이터를 HourlyForecast 배열로 변환
 */
export function transformVilageFcst(items: VilageFcstItem[]): HourlyForecast[] {
  if (!items || items.length === 0) return [];

  const grouped: Record<string, Partial<HourlyForecast>> = {};

  for (const item of items) {
    const key = item.fcstDate + item.fcstTime;
    if (!grouped[key]) {
      grouped[key] = { dateTime: key };
    }

    switch (item.category) {
      case 'TMP':
        grouped[key].temperature = parseFloat(item.fcstValue);
        break;
      case 'SKY':
        grouped[key].sky = parseInt(item.fcstValue);
        break;
      case 'PTY':
        grouped[key].precipitationType = parseInt(item.fcstValue);
        break;
      case 'POP':
        grouped[key].precipitationProbability = parseInt(item.fcstValue);
        break;
      case 'REH':
        grouped[key].humidity = parseInt(item.fcstValue);
        break;
    }
  }

  return Object.values(grouped)
    .filter((h) => h.temperature !== undefined)
    .sort((a, b) => (a.dateTime! > b.dateTime! ? 1 : -1)) as HourlyForecast[];
}

/**
 * 단기예보 데이터에서 일별 예보 추출
 */
export function extractDailyForecast(items: VilageFcstItem[]): DailyForecast[] {
  if (!items || items.length === 0) return [];

  const dailyData: Record<
    string,
    {
      minTemp?: number;
      maxTemp?: number;
      temps: number[];
      amSky?: number;
      pmSky?: number;
      amPty?: number;
      pmPty?: number;
      pops: number[];
    }
  > = {};

  for (const item of items) {
    const date = item.fcstDate;
    const hour = parseInt(item.fcstTime.substring(0, 2));

    if (!dailyData[date]) {
      dailyData[date] = { temps: [], pops: [] };
    }

    switch (item.category) {
      case 'TMN':
        dailyData[date].minTemp = parseFloat(item.fcstValue);
        break;
      case 'TMX':
        dailyData[date].maxTemp = parseFloat(item.fcstValue);
        break;
      case 'TMP':
        dailyData[date].temps.push(parseFloat(item.fcstValue));
        break;
      case 'SKY':
        if (hour < 12) {
          dailyData[date].amSky = parseInt(item.fcstValue);
        } else {
          dailyData[date].pmSky = parseInt(item.fcstValue);
        }
        break;
      case 'PTY':
        if (hour < 12) {
          dailyData[date].amPty = parseInt(item.fcstValue);
        } else {
          dailyData[date].pmPty = parseInt(item.fcstValue);
        }
        break;
      case 'POP':
        dailyData[date].pops.push(parseInt(item.fcstValue));
        break;
    }
  }

  return Object.entries(dailyData)
    .map(([date, data]) => ({
      date,
      minTemp: data.minTemp ?? Math.min(...data.temps),
      maxTemp: data.maxTemp ?? Math.max(...data.temps),
      amSky: data.amSky ?? 1,
      pmSky: data.pmSky ?? 1,
      amPrecipType: data.amPty ?? 0,
      pmPrecipType: data.pmPty ?? 0,
      precipProbability: data.pops.length > 0 ? Math.max(...data.pops) : 0,
    }))
    .filter((d) => !isNaN(d.minTemp) && !isNaN(d.maxTemp))
    .sort((a, b) => (a.date > b.date ? 1 : -1));
}

/**
 * 중기예보 데이터 변환
 */
export function transformMidTerm(
  taItems: MidTaItem[],
  landItems: MidLandFcstItem[]
): MidTermForecast[] {
  if (!taItems?.length || !landItems?.length) return [];

  const taItem = taItems[0];
  const landItem = landItems[0];
  const forecasts: MidTermForecast[] = [];

  // 오늘 날짜 기준으로 3~10일 예보 생성
  const today = new Date();

  for (let i = 3; i <= 10; i++) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + i);
    const dateStr = formatDateString(targetDate);

    const taKey = `taMin${i}` as keyof MidTaItem;
    const taMaxKey = `taMax${i}` as keyof MidTaItem;
    const wfAmKey = `wf${i}Am` as keyof MidLandFcstItem;
    const wfPmKey = `wf${i}Pm` as keyof MidLandFcstItem;
    const rnAmKey = `rnSt${i}Am` as keyof MidLandFcstItem;
    const rnPmKey = `rnSt${i}Pm` as keyof MidLandFcstItem;

    // 8일 이후는 Am/Pm 구분 없음
    const wfKey = `wf${i}` as keyof MidLandFcstItem;
    const rnKey = `rnSt${i}` as keyof MidLandFcstItem;

    const minTemp = taItem[taKey];
    const maxTemp = taItem[taMaxKey];

    if (minTemp !== undefined && maxTemp !== undefined) {
      forecasts.push({
        date: dateStr,
        minTemp: typeof minTemp === 'number' ? minTemp : parseInt(String(minTemp)),
        maxTemp: typeof maxTemp === 'number' ? maxTemp : parseInt(String(maxTemp)),
        amWeather: String(landItem[wfAmKey] ?? landItem[wfKey] ?? '맑음'),
        pmWeather: String(landItem[wfPmKey] ?? landItem[wfKey] ?? '맑음'),
        amPrecipProbability:
          typeof landItem[rnAmKey] === 'number'
            ? landItem[rnAmKey]
            : typeof landItem[rnKey] === 'number'
              ? landItem[rnKey]
              : 0,
        pmPrecipProbability:
          typeof landItem[rnPmKey] === 'number'
            ? landItem[rnPmKey]
            : typeof landItem[rnKey] === 'number'
              ? landItem[rnKey]
              : 0,
      });
    }
  }

  return forecasts;
}

function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}
