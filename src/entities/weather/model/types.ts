/**
 * 현재 날씨 (초단기실황 데이터 가공)
 */
export interface CurrentWeather {
  temperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  precipitation: number;
  precipitationType: number;
  observedAt: string; // YYYYMMDDHHMM
}

/**
 * 시간별 예보 (초단기예보 + 단기예보 병합)
 */
export interface HourlyForecast {
  dateTime: string; // YYYYMMDDHHMM
  temperature: number;
  sky?: number;
  precipitationType?: number;
  precipitationProbability?: number;
  humidity?: number;
}

/**
 * 일별 예보 (단기예보 가공)
 */
export interface DailyForecast {
  date: string; // YYYYMMDD
  minTemp: number;
  maxTemp: number;
  amSky: number;
  pmSky: number;
  amPrecipType: number;
  pmPrecipType: number;
  precipProbability: number;
}

/**
 * 중기예보 (3~10일)
 */
export interface MidTermForecast {
  date: string; // YYYYMMDD
  minTemp: number;
  maxTemp: number;
  amWeather: string;
  pmWeather: string;
  amPrecipProbability: number;
  pmPrecipProbability: number;
}

/**
 * 통합 날씨 데이터
 */
export interface WeatherData {
  current: CurrentWeather | null;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  midTerm: MidTermForecast[];
  updatedAt: Date;
}
