import { useState } from 'react';
import { SearchInput } from '@/features/location-search';
import { GeolocationButton } from '@/features/geolocation';
import { AddFavoriteButton } from '@/features/favorite-management';
import { useLocationStore, type SearchResult } from '@/entities/location';
import { getShortLocationName, cn } from '@/shared/lib/utils';
import { getCurrentPosition, reverseGeocode } from '@/shared/lib/geolocation';
import { toast } from '@/shared/ui';

export function WeatherHeader() {
  const { currentLocation, isUsingGeolocation, setCurrentLocation, setGeolocationCoords } = useLocationStore();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleSearch = (result: SearchResult) => {
    setCurrentLocation(result.location);
  };

  const handleRefreshLocation = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      const result = await getCurrentPosition();
      const address = await reverseGeocode(result.latitude, result.longitude);
      setGeolocationCoords(result.grid, result.latitude, result.longitude, address || undefined);
      toast(address ? `${address}` : '위치가 업데이트되었습니다', 'success');
    } catch {
      toast('위치를 업데이트할 수 없습니다', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };

  const locationName = currentLocation
    ? getShortLocationName(currentLocation.address)
    : '위치 선택';

  const locationDetail = currentLocation
    ? isUsingGeolocation
      ? 'GPS 기반'
      : getLocationDetail(currentLocation.address)
    : '지역을 선택하세요';

  return (
    <header className="sticky top-0 z-40 safe-top">
      <div className="backdrop-blur-xl bg-black/20 border-b border-white/10">
        <div className="max-w-[700px] mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Location Info */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {isUsingGeolocation && (
                <div className="relative flex-shrink-0">
                  {/* Pulse animation for active GPS */}
                  <span className="absolute inset-0 rounded-full animate-ping bg-blue-400/20" />
                  <div className="relative w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center ring-2 ring-blue-400/30">
                    <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-white truncate">{locationName}</h1>
                  {isUsingGeolocation && (
                    <span className="flex-shrink-0 px-1.5 py-0.5 text-[10px] font-medium bg-blue-500/30 text-blue-300 rounded-full">
                      GPS
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/50 truncate">{locationDetail}</p>
              </div>
              <AddFavoriteButton />

              {/* Refresh button for geolocation */}
              {isUsingGeolocation && (
                <button
                  onClick={handleRefreshLocation}
                  disabled={isRefreshing}
                  className={cn(
                    'p-2 rounded-full transition-all duration-300',
                    'bg-white/5 hover:bg-white/10 active:bg-white/15',
                    isRefreshing && 'pointer-events-none'
                  )}
                  aria-label="위치 새로고침"
                >
                  <svg
                    className={cn(
                      'w-4 h-4 text-white/60',
                      isRefreshing && 'animate-spin'
                    )}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <SearchInput
                onSelect={handleSearch}
                placeholder="지역 검색..."
                className="hidden sm:block sm:w-52"
              />
              <div className="sm:hidden">
                <SearchInput
                  onSelect={handleSearch}
                  placeholder="지역 검색..."
                />
              </div>
              <GeolocationButton compact />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function getLocationDetail(address: string): string {
  const parts = address.split('-');
  if (parts.length >= 2) {
    return parts.slice(0, 2).join(' ');
  }
  return address;
}
