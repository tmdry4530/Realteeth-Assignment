import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Location, GridCoordinate } from '@/shared/types';
import { DEFAULT_LOCATION } from '@/shared/config/constants';

interface LocationState {
  currentLocation: Location | null;
  isUsingGeolocation: boolean;
  geolocationError: string | null;

  setCurrentLocation: (location: Location) => void;
  setGeolocationCoords: (coords: GridCoordinate, lat: number, lon: number, address?: string) => void;
  setGeolocationError: (error: string | null) => void;
  resetToDefault: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      currentLocation: null,
      isUsingGeolocation: false,
      geolocationError: null,

      setCurrentLocation: (location) =>
        set({
          currentLocation: location,
          isUsingGeolocation: false,
          geolocationError: null,
        }),

      setGeolocationCoords: (coords, lat, lon, address?: string) =>
        set({
          currentLocation: {
            address: address || '현재 위치',
            nx: coords.nx,
            ny: coords.ny,
            latitude: lat,
            longitude: lon,
          },
          isUsingGeolocation: true,
          geolocationError: null,
        }),

      setGeolocationError: (error) =>
        set({
          geolocationError: error,
          isUsingGeolocation: false,
        }),

      resetToDefault: () =>
        set({
          currentLocation: DEFAULT_LOCATION,
          isUsingGeolocation: false,
          geolocationError: null,
        }),
    }),
    {
      name: 'weather-location',
      partialize: (state) => ({
        currentLocation: state.currentLocation,
        isUsingGeolocation: state.isUsingGeolocation,
      }),
    }
  )
);
