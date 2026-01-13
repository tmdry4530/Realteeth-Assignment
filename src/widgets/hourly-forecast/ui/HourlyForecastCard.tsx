import { Card, Skeleton } from '@/shared/ui';
import { useLocationStore } from '@/entities/location';
import { useWeatherData } from '@/entities/weather';
import { formatTemperature, formatTimeString } from '@/shared/lib/utils';
import { WeatherIcon } from '@/widgets/current-weather';

export function HourlyForecastCard() {
  const { currentLocation } = useLocationStore();
  const { hourly, isLoading } = useWeatherData(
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-white">시간별 예보</h2>
        </div>
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 flex flex-col items-center p-3 rounded-xl bg-white/5 min-w-[72px]">
              <Skeleton className="w-10 h-3 mb-2" />
              <Skeleton className="w-10 h-10 rounded-full" />
              <Skeleton className="w-8 h-5 mt-2" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (hourly.length === 0) return null;

  return (
    <Card className="p-4 overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
          <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-white">시간별 예보</h2>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
        {hourly.slice(0, 12).map((item, index) => {
          const time = item.dateTime.slice(8, 12);
          const isNow = index === 0;

          return (
            <div
              key={item.dateTime}
              className={`flex-shrink-0 flex flex-col items-center p-3 rounded-2xl min-w-[72px] transition-all ${
                isNow ? 'bg-white/15 ring-1 ring-white/20' : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <span className={`text-sm mb-2 ${isNow ? 'text-white font-medium' : 'text-white/60'}`}>
                {isNow ? '지금' : formatTimeString(time)}
              </span>
              <WeatherIcon
                sky={item.sky || 1}
                precipitationType={item.precipitationType || 0}
                size="sm"
                animated={isNow}
              />
              <span className={`text-lg font-semibold mt-2 ${isNow ? 'text-white' : 'text-white/90'}`}>
                {formatTemperature(item.temperature)}
              </span>
              {item.precipitationProbability !== undefined && item.precipitationProbability > 0 && (
                <div className="flex items-center gap-1 mt-1">
                  <svg className="w-3 h-3 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" transform="rotate(180 10 10)" />
                  </svg>
                  <span className="text-xs text-blue-300">
                    {item.precipitationProbability}%
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
