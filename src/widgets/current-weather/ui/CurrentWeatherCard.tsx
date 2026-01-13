import { Card, Skeleton } from '@/shared/ui';
import { useLocationStore } from '@/entities/location';
import { useWeatherData } from '@/entities/weather';
import type { CurrentWeather } from '@/entities/weather';
import { formatTemperature, formatTimeString } from '@/shared/lib/utils';
import { PTY_TEXT } from '@/shared/config/constants';
import { WeatherIcon } from './WeatherIcon';

export function CurrentWeatherCard() {
  const { currentLocation } = useLocationStore();
  const { current, daily, isLoading, isError, refetch } = useWeatherData(
    currentLocation ? { nx: currentLocation.nx, ny: currentLocation.ny } : null,
    currentLocation?.address || null
  );

  if (!currentLocation) {
    return (
      <Card className="p-8 text-center animate-fade-in-up">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <p className="text-white/70">지역을 선택하거나 현재 위치를 사용해주세요</p>
        </div>
      </Card>
    );
  }

  if (isLoading) {
    return <CurrentWeatherSkeleton />;
  }

  if (isError) {
    return (
      <Card className="p-6 text-center animate-fade-in-up">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-white/70">날씨 정보를 불러올 수 없습니다</p>
          <button
            onClick={() => refetch()}
            className="glass-button px-4 py-2 text-sm text-white"
          >
            다시 시도
          </button>
        </div>
      </Card>
    );
  }

  if (!current) {
    return (
      <Card className="p-6 text-center">
        <p className="text-white/70">날씨 데이터가 없습니다</p>
      </Card>
    );
  }

  const todayForecast = daily[0];
  const weatherDescription = getWeatherDescription(current);
  const feelsLike = calculateFeelsLike(current.temperature, current.humidity, current.windSpeed);
  const uvIndex = estimateUVIndex(current.precipitationType);
  const { sunrise, sunset } = getSunTimes();

  return (
    <Card className="overflow-hidden animate-fade-in-up">
      {/* Main Weather Display */}
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-baseline gap-2">
              <span className="text-7xl font-light text-white tracking-tight">
                {formatTemperature(current.temperature).replace('°', '')}
              </span>
              <span className="text-3xl text-white/60">°</span>
            </div>

            <p className="text-xl text-white/80 mt-1">{weatherDescription}</p>

            {todayForecast && (
              <div className="flex items-center gap-3 mt-2 text-white/60">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M14.707 12.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  {formatTemperature(todayForecast.minTemp)}
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  {formatTemperature(todayForecast.maxTemp)}
                </span>
              </div>
            )}
          </div>

          <div className="flex-shrink-0">
            <WeatherIcon
              sky={1}
              precipitationType={current.precipitationType}
              size="xl"
            />
          </div>
        </div>
      </div>

      {/* Weather Details Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10">
        <WeatherDetailItem
          icon={<ThermometerIcon />}
          label="체감온도"
          value={formatTemperature(feelsLike)}
        />
        <WeatherDetailItem
          icon={<HumidityIcon />}
          label="습도"
          value={`${current.humidity}%`}
        />
        <WeatherDetailItem
          icon={<WindIcon />}
          label="풍속"
          value={`${current.windSpeed} m/s`}
        />
        <WeatherDetailItem
          icon={<UVIcon level={uvIndex.level} />}
          label="자외선"
          value={uvIndex.text}
          valueColor={uvIndex.color}
        />
      </div>

      {/* Sun Times */}
      <div className="flex items-center justify-around py-4 bg-black/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-white/50">일출</p>
            <p className="text-white font-medium">{sunrise}</p>
          </div>
        </div>

        <div className="h-8 w-px bg-white/10" />

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-white/50">일몰</p>
            <p className="text-white font-medium">{sunset}</p>
          </div>
        </div>
      </div>

      {/* Last Updated */}
      <div className="px-4 py-2 bg-black/5 text-center">
        <p className="text-xs text-white/40">
          {current.observedAt && `${formatTimeString(current.observedAt.slice(8))} 기준`}
        </p>
      </div>
    </Card>
  );
}

interface WeatherDetailItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueColor?: string;
}

function WeatherDetailItem({ icon, label, value, valueColor }: WeatherDetailItemProps) {
  return (
    <div className="flex items-center gap-3 p-4 bg-black/10">
      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-white/50 truncate">{label}</p>
        <p className={`font-semibold truncate ${valueColor || 'text-white'}`}>{value}</p>
      </div>
    </div>
  );
}

function CurrentWeatherSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 space-y-3">
            <Skeleton className="h-16 w-32" />
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="w-24 h-24 rounded-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 p-4 bg-black/10">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-around py-4 bg-black/10">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-full" />
          <div className="space-y-1">
            <Skeleton className="h-3 w-8" />
            <Skeleton className="h-4 w-12" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-full" />
          <div className="space-y-1">
            <Skeleton className="h-3 w-8" />
            <Skeleton className="h-4 w-12" />
          </div>
        </div>
      </div>
    </Card>
  );
}

// Icons
function ThermometerIcon() {
  return (
    <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

function HumidityIcon() {
  return (
    <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707" />
      <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

function WindIcon() {
  return (
    <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
    </svg>
  );
}

function UVIcon({ level }: { level: number }) {
  const color = level <= 2 ? 'text-green-400' : level <= 5 ? 'text-yellow-400' : level <= 7 ? 'text-orange-400' : 'text-red-400';
  return (
    <svg className={`w-5 h-5 ${color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

// Utility functions
function getWeatherDescription(current: CurrentWeather): string {
  if (current.precipitationType > 0) {
    return PTY_TEXT[current.precipitationType] || '강수';
  }
  return '맑음';
}

function calculateFeelsLike(temp: number, humidity: number, windSpeed: number): number {
  // Simplified feels like calculation
  // Heat index when warm, wind chill when cold
  if (temp >= 26) {
    // Heat index approximation
    const hi = temp + 0.33 * (humidity / 100 * 6.105 * Math.exp(17.27 * temp / (237.7 + temp))) - 4;
    return Math.round(hi);
  } else if (temp <= 10 && windSpeed > 1.3) {
    // Wind chill approximation
    const wc = 13.12 + 0.6215 * temp - 11.37 * Math.pow(windSpeed * 3.6, 0.16) + 0.3965 * temp * Math.pow(windSpeed * 3.6, 0.16);
    return Math.round(wc);
  }
  return Math.round(temp);
}

function estimateUVIndex(precipitationType: number): { level: number; text: string; color: string } {
  const hour = new Date().getHours();

  // No UV at night
  if (hour < 6 || hour > 19) {
    return { level: 0, text: '없음', color: 'text-white/60' };
  }

  // Reduced UV during precipitation
  if (precipitationType > 0) {
    return { level: 1, text: '낮음', color: 'text-green-400' };
  }

  // Peak UV during midday
  if (hour >= 11 && hour <= 14) {
    return { level: 6, text: '높음', color: 'text-orange-400' };
  }

  if (hour >= 9 && hour <= 16) {
    return { level: 4, text: '보통', color: 'text-yellow-400' };
  }

  return { level: 2, text: '낮음', color: 'text-green-400' };
}

function getSunTimes(): { sunrise: string; sunset: string } {
  const now = new Date();
  const month = now.getMonth() + 1;

  // Approximate sunrise/sunset times for Korea by month
  const sunTimes: Record<number, { sunrise: string; sunset: string }> = {
    1: { sunrise: '07:47', sunset: '17:30' },
    2: { sunrise: '07:22', sunset: '18:05' },
    3: { sunrise: '06:42', sunset: '18:38' },
    4: { sunrise: '05:55', sunset: '19:10' },
    5: { sunrise: '05:20', sunset: '19:40' },
    6: { sunrise: '05:10', sunset: '19:57' },
    7: { sunrise: '05:20', sunset: '19:53' },
    8: { sunrise: '05:40', sunset: '19:25' },
    9: { sunrise: '06:05', sunset: '18:42' },
    10: { sunrise: '06:30', sunset: '17:57' },
    11: { sunrise: '07:02', sunset: '17:22' },
    12: { sunrise: '07:32', sunset: '17:15' },
  };

  return sunTimes[month] || { sunrise: '06:00', sunset: '18:00' };
}
