import { useEffect } from 'react';
import { WeatherHeader } from '@/widgets/weather-header';
import { CurrentWeatherCard } from '@/widgets/current-weather';
import { HourlyForecastCard } from '@/widgets/hourly-forecast';
import { DailyForecastCard } from '@/widgets/daily-forecast';
import { FavoriteList } from '@/features/favorite-management';
import { useLocationStore } from '@/entities/location';
import { useWeatherData } from '@/entities/weather';
import { getCurrentPosition, reverseGeocode } from '@/shared/lib/geolocation';

export function HomePage() {
  const { currentLocation, setGeolocationCoords, resetToDefault } =
    useLocationStore();
  const { current } = useWeatherData(
    currentLocation ? { nx: currentLocation.nx, ny: currentLocation.ny } : null,
    currentLocation?.address || null
  );

  // 첫 방문 시 위치 설정
  useEffect(() => {
    if (!currentLocation) {
      // Geolocation 시도
      getCurrentPosition()
        .then(async (result) => {
          const address = await reverseGeocode(result.latitude, result.longitude);
          setGeolocationCoords(result.grid, result.latitude, result.longitude, address || undefined);
        })
        .catch(() => {
          // 실패 시 기본 위치 (서울) 사용
          resetToDefault();
        });
    }
  }, [currentLocation, setGeolocationCoords, resetToDefault]);

  // 날씨와 시간에 따른 배경 클래스 결정
  const bgClass = getWeatherBackground(current?.precipitationType);

  return (
    <div className={`min-h-screen min-h-[100dvh] ${bgClass} transition-all duration-1000`}>
      <WeatherHeader />

      <main className="max-w-[700px] mx-auto px-4 py-6 space-y-4 safe-bottom">
        {/* Favorites - horizontal scroll */}
        <div className="animate-fade-in-up stagger-1">
          <FavoriteList />
        </div>

        {/* Current Weather */}
        <div className="animate-fade-in-up stagger-2">
          <CurrentWeatherCard />
        </div>

        {/* Hourly Forecast */}
        <div className="animate-fade-in-up stagger-3">
          <HourlyForecastCard />
        </div>

        {/* Daily Forecast */}
        <div className="animate-fade-in-up stagger-4">
          <DailyForecastCard />
        </div>
      </main>

      <footer className="max-w-[700px] mx-auto px-4 py-6 text-center text-white/30 text-xs safe-bottom">
        <p>데이터 제공: 기상청</p>
      </footer>
    </div>
  );
}

function getWeatherBackground(precipitationType?: number): string {
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour >= 19;

  // Night background
  if (isNight) {
    return 'weather-gradient-night';
  }

  // Weather-based backgrounds
  if (!precipitationType) return 'weather-gradient-clear';

  switch (precipitationType) {
    case 1:
    case 4:
    case 5:
      return 'weather-gradient-rain';
    case 3:
    case 7:
      return 'weather-gradient-snow';
    case 2:
    case 6:
      return 'weather-gradient-cloudy';
    default:
      return 'weather-gradient-clear';
  }
}
