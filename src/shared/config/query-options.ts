export const queryOptions = {
  // 초단기실황 - 매시 갱신, 10분 stale
  ultraSrtNcst: {
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: true,
    retry: 2,
  },

  // 초단기예보 - 30분마다 갱신
  ultraSrtFcst: {
    staleTime: 15 * 60 * 1000,
    gcTime: 45 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 2,
  },

  // 단기예보 - 3시간마다 갱신
  vilageFcst: {
    staleTime: 30 * 60 * 1000,
    gcTime: 3 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 2,
  },

  // 중기예보 - 12시간마다 갱신
  midFcst: {
    staleTime: 6 * 60 * 60 * 1000,
    gcTime: 12 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 2,
  },

  // 즐겨찾기 - 자주 변경 가능
  favorites: {
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: true,
    retry: 1,
  },
} as const;
