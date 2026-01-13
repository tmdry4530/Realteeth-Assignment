// ============================================
// Location Types
// ============================================

export interface Location {
  address: string;        // 전체 주소 (서울특별시-종로구-청운동)
  nx: number;             // 격자 X좌표
  ny: number;             // 격자 Y좌표
  latitude?: number;      // 위도 (geolocation용)
  longitude?: number;     // 경도 (geolocation용)
}

export interface GridCoordinate {
  nx: number;
  ny: number;
}

// ============================================
// Favorite Types
// ============================================

export interface Favorite {
  id: string;
  address: string;
  alias: string | null;
  nx: number;
  ny: number;
  orderIndex: number;
  createdAt: Date;
}

// ============================================
// API Types
// ============================================

export interface KMAResponse<T> {
  response: {
    header: {
      resultCode: string;
      resultMsg: string;
    };
    body: {
      dataType: string;
      items: {
        item: T[];
      };
      numOfRows: number;
      pageNo: number;
      totalCount: number;
    };
  };
}

// 단기예보 응답 아이템
export interface VilageFcstItem {
  baseDate: string;
  baseTime: string;
  category: string;
  fcstDate: string;
  fcstTime: string;
  fcstValue: string;
  nx: number;
  ny: number;
}

// 초단기실황 응답 아이템
export interface UltraSrtNcstItem {
  baseDate: string;
  baseTime: string;
  category: string;
  nx: number;
  ny: number;
  obsrValue: string;
}

// 초단기예보 응답 아이템
export interface UltraSrtFcstItem {
  baseDate: string;
  baseTime: string;
  category: string;
  fcstDate: string;
  fcstTime: string;
  fcstValue: string;
  nx: number;
  ny: number;
}

// 중기기온예보 응답 아이템
export interface MidTaItem {
  regId: string;
  taMin3: number;
  taMax3: number;
  taMin4: number;
  taMax4: number;
  taMin5: number;
  taMax5: number;
  taMin6: number;
  taMax6: number;
  taMin7: number;
  taMax7: number;
  taMin8: number;
  taMax8: number;
  taMin9: number;
  taMax9: number;
  taMin10: number;
  taMax10: number;
  [key: string]: string | number;
}

// 중기육상예보 응답 아이템
export interface MidLandFcstItem {
  regId: string;
  rnSt3Am: number;
  rnSt3Pm: number;
  rnSt4Am: number;
  rnSt4Pm: number;
  rnSt5Am: number;
  rnSt5Pm: number;
  rnSt6Am: number;
  rnSt6Pm: number;
  rnSt7Am: number;
  rnSt7Pm: number;
  rnSt8: number;
  rnSt9: number;
  rnSt10: number;
  wf3Am: string;
  wf3Pm: string;
  wf4Am: string;
  wf4Pm: string;
  wf5Am: string;
  wf5Pm: string;
  wf6Am: string;
  wf6Pm: string;
  wf7Am: string;
  wf7Pm: string;
  wf8: string;
  wf9: string;
  wf10: string;
  [key: string]: string | number;
}
