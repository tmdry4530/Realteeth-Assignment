import { Card, Skeleton } from '@/shared/ui';
import { useLocationStore } from '@/entities/location';
import { useWeatherData } from '@/entities/weather';
import { formatTemperature, formatDateString } from '@/shared/lib/utils';
import { WeatherIcon } from '@/widgets/current-weather';

export function DailyForecastCard() {
  const { currentLocation } = useLocationStore();
  const { daily, midTerm, isLoading } = useWeatherData(
    currentLocation ? { nx: currentLocation.nx, ny: currentLocation.ny } : null,
    currentLocation?.address || null
  );

  if (!currentLocation) return null;

  if (isLoading) {
    return (
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
            <svg className="w-4 h-4 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-white">주간 예보</h2>
        </div>
        <div className="space-y-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-2">
              <Skeleton className="w-20 h-5" />
              <Skeleton className="w-8 h-8 rounded-full" />
              <Skeleton className="flex-1 h-2 rounded-full" />
              <Skeleton className="w-16 h-5" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  const allDays = [...daily, ...midTerm].slice(0, 10);
  if (allDays.length === 0) return null;

  // 온도 범위 계산 (차트용)
  const temps = allDays.flatMap((d) => [d.minTemp, d.maxTemp]);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const tempRange = maxTemp - minTemp || 1;

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
          <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-white">주간 예보</h2>
      </div>

      <div className="space-y-1">
        {allDays.map((day, index) => {
          const dayName = getDayName(day.date, index);
          const minPos = ((day.minTemp - minTemp) / tempRange) * 100;
          const maxPos = ((day.maxTemp - minTemp) / tempRange) * 100;
          const isToday = index === 0;

          // midTerm은 sky 대신 날씨 텍스트 사용
          const isMidTerm = 'amWeather' in day;
          const precipType = isMidTerm ? weatherTextToPty((day as any).amWeather) : (day as any).amPrecipType || 0;
          const sky = isMidTerm ? weatherTextToSky((day as any).amWeather) : (day as any).amSky || 1;

          return (
            <div
              key={day.date}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                isToday ? 'bg-white/10' : 'hover:bg-white/5'
              }`}
            >
              <span className={`w-16 text-sm ${isToday ? 'text-white font-medium' : 'text-white/70'}`}>
                {dayName}
              </span>

              <div className="w-8 flex justify-center">
                <WeatherIcon sky={sky} precipitationType={precipType} size="sm" animated={false} />
              </div>

              {/* 최저 온도 */}
              <span className="w-10 text-right text-sm text-blue-300 font-medium">
                {formatTemperature(day.minTemp)}
              </span>

              {/* 온도 바 */}
              <div className="flex-1 relative h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="absolute h-full rounded-full"
                  style={{
                    left: `${minPos}%`,
                    width: `${Math.max(maxPos - minPos, 2)}%`,
                    background: 'linear-gradient(90deg, #60A5FA 0%, #FBBF24 50%, #F97316 100%)',
                  }}
                />
                {/* Min temp indicator */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-blue-400 rounded-full shadow-sm shadow-blue-500/50"
                  style={{ left: `calc(${minPos}% - 4px)` }}
                />
                {/* Max temp indicator */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-orange-400 rounded-full shadow-sm shadow-orange-500/50"
                  style={{ left: `calc(${maxPos}% - 4px)` }}
                />
              </div>

              {/* 최고 온도 */}
              <span className="w-10 text-right text-sm text-orange-300 font-medium">
                {formatTemperature(day.maxTemp)}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function getDayName(dateStr: string, index: number): string {
  if (index === 0) return '오늘';
  if (index === 1) return '내일';

  const date = new Date(
    parseInt(dateStr.slice(0, 4)),
    parseInt(dateStr.slice(4, 6)) - 1,
    parseInt(dateStr.slice(6, 8))
  );

  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const dayOfWeek = days[date.getDay()];

  return `${formatDateString(dateStr, 'slash')} ${dayOfWeek}`;
}

function weatherTextToSky(text: string): number {
  if (text.includes('맑음')) return 1;
  if (text.includes('구름많음')) return 3;
  return 4; // 흐림
}

function weatherTextToPty(text: string): number {
  if (text.includes('비')) return 1;
  if (text.includes('눈')) return 3;
  return 0;
}
