# 날씨 앱 프로젝트 구현 계획

## 프로젝트 개요

글래스모피즘 스타일의 반응형 날씨 앱. 기상청 API를 활용하여 대한민국 지역별 날씨 정보를 제공하고, Supabase를 통해 즐겨찾기 기능을 구현합니다.

---

## 기술 스택

| 카테고리 | 기술 |
|---------|------|
| Framework | React 18+ (Vite) |
| Language | TypeScript |
| Architecture | FSD (Feature-Sliced Design) |
| Styling | Tailwind CSS |
| Server State | TanStack Query v5 |
| Backend | Supabase (즐겨찾기 저장) |
| API | 기상청 공공데이터 API |
| Testing | Vitest + React Testing Library + Playwright |

---

## 디자인 스펙 (구체적 수치)

### 글래스모피즘 CSS
```css
/* 기본 글래스 카드 */
.glass-card {
  @apply backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl shadow-xl;
}

/* 강조 글래스 카드 */
.glass-card-accent {
  @apply backdrop-blur-lg bg-white/15 border border-white/25 rounded-3xl shadow-2xl;
}
```

### 컬러 팔레트
```typescript
const colors = {
  primary: {
    dark: '#0d4f5c',      // 어두운 청록
    DEFAULT: '#14747a',   // 기본 청록
    light: '#1a9ba3',     // 밝은 청록
  },
  glass: {
    bg: 'rgba(255, 255, 255, 0.1)',
    border: 'rgba(255, 255, 255, 0.2)',
    text: 'rgba(255, 255, 255, 0.9)',
  }
};
```

### 반응형 Breakpoints
| Breakpoint | 너비 | 레이아웃 |
|------------|------|---------|
| Mobile | < 768px | 1컬럼, 세로 스크롤 |
| Tablet | 768px - 1024px | 1컬럼, 넓은 카드 |
| Desktop | >= 1024px | 2컬럼 (좌 40% / 우 60%) |
| Max Width | 1440px | 최대 컨텐츠 너비 |

### 날씨 상태별 동적 배경
```typescript
const weatherBackgrounds: Record<WeatherCondition, string> = {
  clear_day: 'bg-gradient-to-br from-sky-400 via-blue-500 to-blue-600',
  clear_night: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900',
  cloudy: 'bg-gradient-to-br from-gray-400 via-slate-500 to-gray-600',
  overcast: 'bg-gradient-to-br from-slate-500 via-gray-600 to-slate-700',
  rainy: 'bg-gradient-to-br from-slate-600 via-blue-gray-700 to-slate-800',
  snowy: 'bg-gradient-to-br from-slate-200 via-blue-100 to-gray-300',
  foggy: 'bg-gradient-to-br from-gray-300 via-slate-400 to-gray-500',
};
```

---

## FSD 아키텍처 구조

```
src/
├── app/                      # 앱 초기화, 프로바이더, 라우팅
│   ├── providers/
│   │   ├── QueryProvider.tsx
│   │   └── index.ts
│   ├── styles/
│   │   └── globals.css
│   ├── App.tsx
│   └── main.tsx
│
├── pages/                    # 페이지 컴포넌트
│   ├── home/                 # 메인 페이지 (현재 위치 날씨)
│   │   ├── ui/
│   │   │   └── HomePage.tsx
│   │   └── index.ts
│   ├── search/               # 검색 페이지
│   │   ├── ui/
│   │   │   └── SearchPage.tsx
│   │   └── index.ts
│   └── detail/               # 상세 페이지 (즐겨찾기 클릭 시)
│       ├── ui/
│       │   └── DetailPage.tsx
│       └── index.ts
│
├── widgets/                  # 독립적인 UI 블록
│   ├── weather-card/         # 날씨 카드 위젯
│   ├── hourly-forecast/      # 시간대별 예보 위젯
│   ├── weekly-forecast/      # 주간 예보 위젯
│   ├── favorites-list/       # 즐겨찾기 목록 위젯
│   └── search-bar/           # 검색창 위젯
│
├── features/                 # 비즈니스 로직 기능
│   ├── location/             # 위치 감지 기능
│   │   ├── api/
│   │   ├── hooks/
│   │   └── ui/
│   ├── search/               # 장소 검색 기능
│   │   ├── api/
│   │   ├── hooks/
│   │   └── ui/
│   ├── favorites/            # 즐겨찾기 기능
│   │   ├── api/
│   │   ├── hooks/
│   │   └── ui/
│   └── weather/              # 날씨 조회 기능
│       ├── api/
│       ├── hooks/
│       └── ui/
│
├── entities/                 # 비즈니스 엔티티
│   ├── location/             # 위치 엔티티
│   │   ├── model/
│   │   └── ui/
│   ├── weather/              # 날씨 엔티티
│   │   ├── model/
│   │   └── ui/
│   └── favorite/             # 즐겨찾기 엔티티
│       ├── model/
│       └── ui/
│
└── shared/                   # 공유 유틸리티
    ├── api/                  # API 클라이언트
    │   ├── kma/              # 기상청 API
    │   │   ├── client.ts
    │   │   ├── types.ts
    │   │   └── endpoints.ts
    │   └── index.ts
    ├── config/               # 환경변수, 상수
    │   ├── env.ts
    │   └── constants.ts
    ├── lib/                  # 유틸리티 함수
    │   ├── supabase/
    │   │   ├── client.ts
    │   │   └── index.ts
    │   ├── device-id/
    │   │   └── index.ts
    │   ├── geolocation/
    │   │   └── index.ts
    │   └── coordinate/       # 격자좌표 변환
    │       ├── converter.ts
    │       ├── grid-data.ts  # 격자좌표 매핑 데이터
    │       └── index.ts
    ├── ui/                   # 공통 UI 컴포넌트
    │   ├── Button/
    │   ├── Card/
    │   ├── Input/
    │   ├── Modal/
    │   └── Skeleton/
    └── types/                # 공통 타입 정의
        └── index.ts
```

---

## 데이터 모델

### Location (위치)
```typescript
interface Location {
  id: string;
  name: string;           // 전체 주소 (서울특별시-종로구-청운동)
  displayName: string;    // 표시용 이름 (청운동)
  sido: string;           // 시/도
  sigungu?: string;       // 시/군/구
  dong?: string;          // 동
  nx: number;             // 격자 X좌표
  ny: number;             // 격자 Y좌표
}

// 격자좌표 매핑 데이터 타입
interface GridCoordinate {
  address: string;        // "서울특별시-종로구"
  nx: number;
  ny: number;
  lat: number;
  lon: number;
}
```

### Weather (날씨)
```typescript
// 하늘 상태 코드
type SkyStatus = 1 | 3 | 4; // 1: 맑음, 3: 구름많음, 4: 흐림

// 강수 형태 코드
type PrecipitationType = 0 | 1 | 2 | 3 | 4; // 0: 없음, 1: 비, 2: 비/눈, 3: 눈, 4: 소나기

interface CurrentWeather {
  temperature: number;    // 현재 기온 (℃)
  humidity: number;       // 습도 (%)
  sky: SkyStatus;
  precipitation: PrecipitationType;
  precipitationAmount: string; // 강수량
  windSpeed: number;      // 풍속 (m/s)
  windDirection: number;  // 풍향 (deg)
  updatedAt: string;      // 발표 시간
}

interface HourlyForecast {
  dateTime: string;       // 예보 일시 (YYYYMMDDHH00)
  temperature: number;
  sky: SkyStatus;
  precipitation: PrecipitationType;
  precipitationProbability: number; // 강수확률 (%)
}

interface DailyForecast {
  date: string;           // YYYYMMDD
  minTemp: number;
  maxTemp: number;
  amSky: SkyStatus;
  pmSky: SkyStatus;
  amPrecipProb: number;
  pmPrecipProb: number;
}
```

### Favorite (즐겨찾기)
```typescript
interface Favorite {
  id: string;
  deviceId: string;
  locationName: string;   // 전체 주소
  displayName: string;    // 표시 이름
  sido: string;
  sigungu?: string;
  dong?: string;
  nx: number;
  ny: number;
  alias: string;          // 사용자 지정 별칭
  orderIndex: number;     // 정렬 순서 (0-5)
  createdAt: string;
  updatedAt: string;
}
```

---

## 기상청 API 상세 스펙

> 참고: [기상청 API Hub](https://apihub.kma.go.kr/), [공공데이터포털 단기예보](https://www.data.go.kr/data/15084084/openapi.do), [공공데이터포털 중기예보](https://www.data.go.kr/data/15059468/openapi.do)

### API 서비스 구분

기상청 API Hub와 공공데이터포털 두 가지 경로로 접근 가능합니다.

| 서비스 | 기상청 API Hub | 공공데이터포털 |
|--------|---------------|---------------|
| Base URL | `https://apihub.kma.go.kr/api/typ02/openApi/` | `https://apis.data.go.kr/1360000/` |
| 단기예보 | `VilageFcstInfoService_2.0/` | `VilageFcstInfoService_2.0/` |
| 중기예보 | `MidFcstInfoService/` | `MidFcstInfoService/` |

### 단기예보 서비스 (VilageFcstInfoService_2.0)

전국을 5km×5km 격자로 나누어 읍/면/동 단위의 상세 날씨를 제공합니다.

| API | 엔드포인트 | 용도 | 발표시간 |
|-----|-----------|------|---------|
| 초단기실황 | `getUltraSrtNcst` | 현재 기상관측값 | 매시 정각 (10분 후 조회 가능) |
| 초단기예보 | `getUltraSrtFcst` | 6시간 이내 예보 | 매시 30분 (45분 후 조회 가능) |
| 단기예보 | `getVilageFcst` | 3일간 시간별 예보 | 02,05,08,11,14,17,20,23시 |

### 중기예보 서비스 (MidFcstInfoService)

3일~10일 후 예보를 제공합니다. 일 2회(06시, 18시) 발표됩니다.

| API | 엔드포인트 | 용도 | 파라미터 |
|-----|-----------|------|---------|
| 중기전망 | `getMidFcst` | 기상 전망 텍스트 | stnId, tmFc |
| 중기육상예보 | `getMidLandFcst` | 강수확률, 날씨 | regId, tmFc |
| 중기기온예보 | `getMidTa` | 최저/최고 기온 | regId, tmFc |

**주의**: 중기육상예보와 중기기온예보는 서로 다른 regId(예보구역코드)를 사용합니다.
- 육상예보 서울: `11B00000`
- 기온예보 서울: `11B10101`

### 요청 파라미터

#### 단기예보 공통 파라미터
```typescript
interface ShortTermRequestParams {
  serviceKey: string;     // API 인증키 (URL Encoding)
  numOfRows: number;      // 한 페이지 결과 수 (기본: 1000)
  pageNo: number;         // 페이지 번호 (기본: 1)
  dataType: 'JSON' | 'XML'; // 응답 타입 (기본: XML)
  base_date: string;      // 발표일자 (YYYYMMDD)
  base_time: string;      // 발표시각 (HHMM)
  nx: number;             // 격자 X좌표 (1~149)
  ny: number;             // 격자 Y좌표 (1~253)
}
```

#### 중기예보 파라미터
```typescript
interface MidTermRequestParams {
  serviceKey: string;     // API 인증키
  numOfRows: number;
  pageNo: number;
  dataType: 'JSON' | 'XML';
  regId: string;          // 예보구역코드 (8자리)
  tmFc: string;           // 발표시각 (YYYYMMDDHHMM, 0600 또는 1800)
}
```

### 예보 항목 코드 (Category)

#### 단기예보 항목 (14개)
| 코드 | 설명 | 단위 | 비고 |
|------|------|------|------|
| **TMP** | 1시간 기온 | ℃ | |
| **TMN** | 일 최저기온 | ℃ | 06시 발표 |
| **TMX** | 일 최고기온 | ℃ | 06시 발표 |
| **SKY** | 하늘상태 | 코드 | 1:맑음, 3:구름많음, 4:흐림 |
| **PTY** | 강수형태 | 코드 | 0:없음, 1:비, 2:비/눈, 3:눈, 4:소나기 |
| **POP** | 강수확률 | % | |
| **PCP** | 1시간 강수량 | mm | 범주형 (1mm 미만, 1~30mm 등) |
| **REH** | 습도 | % | |
| **SNO** | 1시간 신적설 | cm | 범주형 |
| **UUU** | 풍속(동서성분) | m/s | 동:+, 서:- |
| **VVV** | 풍속(남북성분) | m/s | 북:+, 남:- |
| **VEC** | 풍향 | deg | 0~360 |
| **WSD** | 풍속 | m/s | |
| **WAV** | 파고 | M | 해상 전용 |

#### 초단기실황 항목 (8개)
| 코드 | 설명 | 단위 |
|------|------|------|
| **T1H** | 기온 | ℃ |
| **RN1** | 1시간 강수량 | mm |
| **UUU** | 풍속(동서성분) | m/s |
| **VVV** | 풍속(남북성분) | m/s |
| **REH** | 습도 | % |
| **PTY** | 강수형태 | 코드 |
| **VEC** | 풍향 | deg |
| **WSD** | 풍속 | m/s |

#### 초단기예보 항목 (10개) - 실황과 다름!
| 코드 | 설명 | 단위 |
|------|------|------|
| **T1H** | 기온 | ℃ |
| **RN1** | 1시간 강수량 | mm |
| **SKY** | 하늘상태 | 코드 |
| **UUU** | 풍속(동서성분) | m/s |
| **VVV** | 풍속(남북성분) | m/s |
| **REH** | 습도 | % |
| **PTY** | 강수형태 | 코드 |
| **LGT** | 낙뢰 | kA (킬로암페어) |
| **VEC** | 풍향 | deg |
| **WSD** | 풍속 | m/s |

#### 초단기예보 PTY 코드 (단기와 다름!)
| 값 | 의미 |
|---|------|
| 0 | 없음 |
| 1 | 비 |
| 2 | 비/눈 |
| 3 | 눈 |
| 5 | 빗방울 |
| 6 | 빗방울눈날림 |
| 7 | 눈날림 |

### 응답 데이터 구조
```typescript
interface KMAResponse<T> {
  response: {
    header: {
      resultCode: string; // "00" = 정상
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
interface VilageFcstItem {
  baseDate: string;       // 발표일자
  baseTime: string;       // 발표시각
  category: string;       // 항목코드
  fcstDate: string;       // 예보일자
  fcstTime: string;       // 예보시각
  fcstValue: string;      // 예보값
  nx: number;
  ny: number;
}

// 초단기실황 응답 아이템
interface UltraSrtNcstItem {
  baseDate: string;
  baseTime: string;
  category: 'T1H' | 'RN1' | 'UUU' | 'VVV' | 'REH' | 'PTY' | 'VEC' | 'WSD';
  nx: number;
  ny: number;
  obsrValue: string;      // 관측값 (실황은 obsrValue)
}

// 초단기예보 응답 아이템 (단기예보와 동일 구조, 다른 카테고리)
interface UltraSrtFcstItem {
  baseDate: string;
  baseTime: string;
  category: 'T1H' | 'RN1' | 'SKY' | 'UUU' | 'VVV' | 'REH' | 'PTY' | 'LGT' | 'VEC' | 'WSD';
  fcstDate: string;
  fcstTime: string;
  fcstValue: string;      // 예보값 (실황과 다름!)
  nx: number;
  ny: number;
}

// 중기기온예보 응답 아이템
interface MidTaItem {
  regId: string;
  taMin3: number;         // 3일 후 최저기온
  taMax3: number;         // 3일 후 최고기온
  taMin4: number;         // 4일 후 최저기온
  taMax4: number;         // 4일 후 최고기온
  // ... taMin10, taMax10까지
}

// 중기육상예보 응답 아이템
interface MidLandFcstItem {
  regId: string;
  rnSt3Am: number;        // 3일 후 오전 강수확률
  rnSt3Pm: number;        // 3일 후 오후 강수확률
  wf3Am: string;          // 3일 후 오전 날씨 (맑음, 구름많음 등)
  wf3Pm: string;          // 3일 후 오후 날씨
  // ... 10일 후까지
}
```

### API 호출 시간 규칙 (중요!)

API 발표 후 **실제 데이터가 생성되기까지 시간이 걸립니다**.

| API | 발표 시간 | 조회 가능 시간 | 예보 기간 |
|-----|----------|--------------|----------|
| 초단기실황 | 매시 00분 | **정각 + 10분 이후** | 현재 |
| 초단기예보 | 매시 30분 | **30분 + 15분 이후** (45분~) | 6시간 |
| 단기예보 | 02,05,08,11,14,17,20,23시 | **발표 + 10분 이후** | 3일~글피 |
| 중기예보 | 06시, 18시 | **발표 직후** | 3~10일 |

**단기예보 base_time 선택 로직**:
```typescript
function getBaseTime(now: Date): string {
  const hour = now.getHours();
  const minute = now.getMinutes();

  // 발표시간: 02, 05, 08, 11, 14, 17, 20, 23시
  const baseTimes = [2, 5, 8, 11, 14, 17, 20, 23];

  // 현재 시간에서 10분 전을 기준으로 (API 생성 시간 고려)
  let targetHour = hour;
  if (minute < 10) targetHour -= 1;

  // 가장 가까운 이전 발표시간 찾기
  let baseTime = baseTimes[0];
  for (const bt of baseTimes) {
    if (bt <= targetHour) baseTime = bt;
  }

  return String(baseTime).padStart(2, '0') + '00';
}
```

### 에러 코드 처리
```typescript
const KMA_ERROR_CODES: Record<string, { message: string; retryable: boolean }> = {
  '00': { message: '정상', retryable: false },
  '01': { message: '어플리케이션 에러', retryable: true },
  '02': { message: '데이터베이스 에러', retryable: true },
  '03': { message: '데이터 없음', retryable: false },
  '04': { message: 'HTTP 에러', retryable: true },
  '05': { message: '서비스 연결 실패', retryable: true },
  '10': { message: '잘못된 요청 파라미터', retryable: false },
  '11': { message: '필수 요청 파라미터 누락', retryable: false },
  '12': { message: '해당 오픈 API 서비스 없음', retryable: false },
  '20': { message: '서비스 접근 거부', retryable: false },
  '21': { message: '일일 트래픽 초과', retryable: true }, // 다음날 재시도
  '22': { message: '서비스 키 만료', retryable: false },
  '30': { message: '등록되지 않은 서비스 키', retryable: false },
  '31': { message: '활성화 되지 않은 서비스 키', retryable: false },
};
```

### 날씨 표시 로직

PTY(강수형태)와 SKY(하늘상태)를 조합하여 날씨를 표시합니다.

```typescript
function getWeatherDescription(pty: number, sky: number): string {
  // PTY가 0이 아니면 강수형태 우선
  if (pty !== 0) {
    const ptyMap: Record<number, string> = {
      1: '비', 2: '비/눈', 3: '눈', 4: '소나기',
      5: '빗방울', 6: '빗방울눈날림', 7: '눈날림'
    };
    return ptyMap[pty] || '강수';
  }

  // PTY가 0이면 하늘상태로 표시
  const skyMap: Record<number, string> = {
    1: '맑음', 3: '구름많음', 4: '흐림'
  };
  return skyMap[sky] || '맑음';
}
```

### API 호출 예산 및 최적화 전략

기상청 API는 **일일 1,000회 호출 제한**이 있습니다. 효율적인 호출 전략이 필요합니다.

#### 페이지별 API 호출 횟수

| 페이지 | 호출 API | 호출 수 |
|--------|----------|---------|
| 홈 (현재 위치) | 초단기실황 + 초단기예보 + 단기예보 + 중기예보(2개) | 5회 |
| 즐겨찾기 카드 (6개) | 초단기실황 × 6 | 6회 |
| 상세 페이지 | 초단기실황 + 초단기예보 + 단기예보 + 중기예보(2개) | 5회 |

**최악의 경우**: 홈(11회) + 상세 6회 × 5회 = **41회/세션**

#### 최적화 전략

```typescript
// 1. 요청 중복 제거 (TanStack Query 기본 제공)
// 동일 nx, ny에 대한 중복 요청 자동 병합

// 2. 즐겨찾기 일괄 조회
// 각 즐겨찾기별로 개별 호출하지 않고, 고유 좌표만 추출하여 호출
function getUniqueCoordsFromFavorites(favorites: Favorite[]): GridCoord[] {
  const seen = new Set<string>();
  return favorites.filter(f => {
    const key = `${f.nx}-${f.ny}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(f => ({ nx: f.nx, ny: f.ny }));
}

// 3. 즐겨찾기 카드는 현재 날씨만 표시 (초단기실황 1회)
// 상세 페이지 진입 시에만 전체 예보 조회

// 4. 캐시 적극 활용
// staleTime 내 재요청 방지
```

#### 일일 사용량 예상

| 시나리오 | 예상 호출 수 |
|----------|-------------|
| 일반 사용 (앱 1회 실행, 상세 2회 조회) | ~20회 |
| 적극 사용 (앱 5회 실행, 상세 10회 조회) | ~100회 |
| **일일 한도 대비** | **10% 이하** |

충분한 여유가 있으므로 캐시 전략 위주로 최적화합니다.

---

### 중기예보 예보구역코드 (regId)

중기예보는 시/군/구 단위가 아닌 **광역 권역** 단위로 제공됩니다.

#### 중기육상예보 구역코드 (getMidLandFcst)
| regId | 지역 |
|-------|------|
| 11B00000 | 서울, 인천, 경기도 |
| 11D10000 | 강원도영서 |
| 11D20000 | 강원도영동 |
| 11C20000 | 대전, 세종, 충청남도 |
| 11C10000 | 충청북도 |
| 11F20000 | 광주, 전라남도 |
| 11F10000 | 전북자치도 |
| 11H20000 | 부산, 울산, 경상남도 |
| 11H10000 | 대구, 경상북도 |
| 11G00000 | 제주도 |

#### 중기기온예보 구역코드 (getMidTa)
| regId | 지역 |
|-------|------|
| 11B10101 | 서울 |
| 11B20201 | 인천 |
| 11B20601 | 수원 |
| 11D10301 | 춘천 |
| 11D20501 | 강릉 |
| 11C20401 | 대전 |
| 11C10301 | 청주 |
| 11F20501 | 광주 |
| 11F10201 | 전주 |
| 11H20101 | 부산 |
| 11H20201 | 울산 |
| 11H10701 | 대구 |
| 11G00201 | 제주 |

**구현 전략**: 시/도 → 중기예보 구역코드 매핑 테이블을 생성하여 사용합니다.

```typescript
// shared/lib/coordinate/mid-term-codes.ts

// 시/도 → 중기육상예보 구역코드
export const midLandCodes: Record<string, string> = {
  '서울특별시': '11B00000',
  '인천광역시': '11B00000',
  '경기도': '11B00000',
  '강원특별자치도': '11D10000', // 영서 기본, 필요시 영동 분기
  '대전광역시': '11C20000',
  '세종특별자치시': '11C20000',
  '충청남도': '11C20000',
  '충청북도': '11C10000',
  '광주광역시': '11F20000',
  '전라남도': '11F20000',
  '전북특별자치도': '11F10000',
  '부산광역시': '11H20000',
  '울산광역시': '11H20000',
  '경상남도': '11H20000',
  '대구광역시': '11H10000',
  '경상북도': '11H10000',
  '제주특별자치도': '11G00000',
};

// 시/도 → 중기기온예보 구역코드 (대표 도시)
export const midTaCodes: Record<string, string> = {
  '서울특별시': '11B10101',
  '인천광역시': '11B20201',
  '경기도': '11B20601', // 수원
  '강원특별자치도': '11D10301', // 춘천
  '대전광역시': '11C20401',
  '세종특별자치시': '11C20401', // 대전 사용
  '충청남도': '11C20401', // 대전
  '충청북도': '11C10301', // 청주
  '광주광역시': '11F20501',
  '전라남도': '11F20501', // 광주
  '전북특별자치도': '11F10201', // 전주
  '부산광역시': '11H20101',
  '울산광역시': '11H20201',
  '경상남도': '11H20101', // 부산
  '대구광역시': '11H10701',
  '경상북도': '11H10701', // 대구
  '제주특별자치도': '11G00201',
};
```

---

## TanStack Query 캐싱 전략

```typescript
// shared/config/query-options.ts

export const weatherQueryOptions = {
  // 초단기실황 - 매시 갱신, 10분 stale
  currentWeather: {
    staleTime: 10 * 60 * 1000,      // 10분
    gcTime: 30 * 60 * 1000,         // 30분
    refetchOnWindowFocus: true,
    retry: 2,
  },

  // 초단기예보 - 30분마다 갱신
  ultraShortForecast: {
    staleTime: 15 * 60 * 1000,      // 15분
    gcTime: 45 * 60 * 1000,         // 45분
    refetchOnWindowFocus: false,
    retry: 2,
  },

  // 단기예보 - 3시간마다 갱신
  shortTermForecast: {
    staleTime: 30 * 60 * 1000,      // 30분
    gcTime: 3 * 60 * 60 * 1000,     // 3시간
    refetchOnWindowFocus: false,
    retry: 2,
  },

  // 중기예보 - 12시간마다 갱신
  midTermForecast: {
    staleTime: 6 * 60 * 60 * 1000,  // 6시간
    gcTime: 12 * 60 * 60 * 1000,    // 12시간
    refetchOnWindowFocus: false,
    retry: 2,
  },

  // 즐겨찾기 - 자주 변경 가능
  favorites: {
    staleTime: 5 * 60 * 1000,       // 5분
    gcTime: 30 * 60 * 1000,         // 30분
    refetchOnWindowFocus: true,
    retry: 1,
  },
};
```

---

## Device ID 구현 전략

```typescript
// shared/lib/device-id/index.ts

const DEVICE_ID_KEY = 'weather_app_device_id';

/**
 * 디바이스 ID 가져오기 (없으면 생성)
 * - localStorage에 영구 저장
 * - UUID v4 형식 사용
 */
export function getDeviceId(): string {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);

  if (!deviceId) {
    deviceId = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }

  return deviceId;
}

/**
 * 디바이스 ID 존재 여부 확인
 */
export function hasDeviceId(): boolean {
  return localStorage.getItem(DEVICE_ID_KEY) !== null;
}

/**
 * 디바이스 ID 재생성 (데이터 초기화 시)
 */
export function regenerateDeviceId(): string {
  const newId = crypto.randomUUID();
  localStorage.setItem(DEVICE_ID_KEY, newId);
  return newId;
}
```

---

## 에러 처리 전략

### 에러 타입 정의
```typescript
// shared/types/errors.ts

export type ApiErrorType =
  | 'NETWORK_ERROR'
  | 'API_ERROR'
  | 'RATE_LIMIT'
  | 'INVALID_PARAMS'
  | 'NO_DATA'
  | 'SERVICE_UNAVAILABLE';

export interface ApiError {
  type: ApiErrorType;
  code?: string;
  message: string;
  retryable: boolean;
  retryAfter?: number; // ms
}

export const createApiError = (type: ApiErrorType, code?: string): ApiError => {
  const errorConfig: Record<ApiErrorType, Omit<ApiError, 'type' | 'code'>> = {
    NETWORK_ERROR: {
      message: '네트워크 연결을 확인해주세요',
      retryable: true,
    },
    API_ERROR: {
      message: '날씨 정보를 가져오는데 실패했습니다',
      retryable: true,
    },
    RATE_LIMIT: {
      message: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요',
      retryable: true,
      retryAfter: 60000,
    },
    INVALID_PARAMS: {
      message: '잘못된 요청입니다',
      retryable: false,
    },
    NO_DATA: {
      message: '해당 장소의 정보가 제공되지 않습니다',
      retryable: false,
    },
    SERVICE_UNAVAILABLE: {
      message: '기상청 서비스가 일시적으로 이용 불가합니다',
      retryable: true,
      retryAfter: 300000,
    },
  };

  return { type, code, ...errorConfig[type] };
};
```

### 에러 UI 컴포넌트
```typescript
// shared/ui/ErrorMessage/ErrorMessage.tsx

interface ErrorMessageProps {
  error: ApiError;
  onRetry?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ error, onRetry }) => (
  <div className="glass-card p-6 text-center">
    <p className="text-white/90 mb-4">{error.message}</p>
    {error.retryable && onRetry && (
      <Button onClick={onRetry} variant="secondary">
        다시 시도
      </Button>
    )}
  </div>
);
```

---

## 격자좌표 데이터 통합 전략

### 데이터 소스
1. **기상청 격자좌표 변환표**: https://www.kma.go.kr 에서 Excel 다운로드
2. **korea_districts.json**: 프로젝트 제공 파일 (주소 문자열 배열)

### 데이터 변환 및 저장
```typescript
// 변환된 격자좌표 데이터 형식
// 파일: shared/lib/coordinate/grid-data.ts

export const gridCoordinates: Record<string, { nx: number; ny: number }> = {
  "서울특별시": { nx: 60, ny: 127 },
  "서울특별시-종로구": { nx: 60, ny: 127 },
  "서울특별시-중구": { nx: 60, ny: 127 },
  "부산광역시": { nx: 98, ny: 76 },
  "부산광역시-중구": { nx: 97, ny: 74 },
  // ... 전체 시/군/구 데이터
};
```

### 좌표 조회 로직
```typescript
// shared/lib/coordinate/converter.ts

import { gridCoordinates } from './grid-data';

/**
 * 주소에서 격자좌표 조회
 * 동 단위가 없으면 시/군/구 좌표 사용
 * 시/군/구도 없으면 시/도 좌표 사용
 */
export function getGridCoordinate(address: string): { nx: number; ny: number } | null {
  // 정확한 주소 매칭
  if (gridCoordinates[address]) {
    return gridCoordinates[address];
  }

  // 동 단위 제거 후 시도
  const parts = address.split('-');
  if (parts.length === 3) {
    const sigunguAddress = `${parts[0]}-${parts[1]}`;
    if (gridCoordinates[sigunguAddress]) {
      return gridCoordinates[sigunguAddress];
    }
  }

  // 시/도 단위로 시도
  if (parts.length >= 2) {
    const sidoAddress = parts[0];
    if (gridCoordinates[sidoAddress]) {
      return gridCoordinates[sidoAddress];
    }
  }

  return null;
}

/**
 * 위경도 → 격자좌표 변환 (Geolocation API 결과용)
 * 기상청 제공 변환 공식 사용
 */
export function latLonToGrid(lat: number, lon: number): { nx: number; ny: number } {
  const RE = 6371.00877;
  const GRID = 5.0;
  const SLAT1 = 30.0;
  const SLAT2 = 60.0;
  const OLON = 126.0;
  const OLAT = 38.0;
  const XO = 43;
  const YO = 136;

  const DEGRAD = Math.PI / 180.0;

  const re = RE / GRID;
  const slat1 = SLAT1 * DEGRAD;
  const slat2 = SLAT2 * DEGRAD;
  const olon = OLON * DEGRAD;
  const olat = OLAT * DEGRAD;

  let sn = Math.tan(Math.PI * 0.25 + slat2 * 0.5) / Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sn = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);
  let sf = Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sf = (Math.pow(sf, sn) * Math.cos(slat1)) / sn;
  let ro = Math.tan(Math.PI * 0.25 + olat * 0.5);
  ro = (re * sf) / Math.pow(ro, sn);

  let ra = Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5);
  ra = (re * sf) / Math.pow(ra, sn);
  let theta = lon * DEGRAD - olon;
  if (theta > Math.PI) theta -= 2.0 * Math.PI;
  if (theta < -Math.PI) theta += 2.0 * Math.PI;
  theta *= sn;

  const nx = Math.floor(ra * Math.sin(theta) + XO + 0.5);
  const ny = Math.floor(ro - ra * Math.cos(theta) + YO + 0.5);

  return { nx, ny };
}
```

---

## 구현 단계

### Phase 1: 프로젝트 초기 설정
- [ ] Vite + React + TypeScript 프로젝트 생성
  ```bash
  npm create vite@latest weather-app -- --template react-ts
  ```
- [ ] Tailwind CSS 설정 (v3.4+)
- [ ] FSD 폴더 구조 생성
- [ ] ESLint + Prettier 설정
- [ ] TanStack Query v5 설정
- [ ] Supabase 클라이언트 설정
- [ ] 환경변수 설정 (.env)
  ```
  VITE_KMA_API_KEY=기상청_API_키
  VITE_SUPABASE_URL=supabase_url
  VITE_SUPABASE_ANON_KEY=supabase_anon_key
  ```
- [ ] React Router 설정

### Phase 2: 공유 모듈 구현 (shared/)
- [ ] 기상청 API 클라이언트 구현
- [ ] 격자좌표 변환 유틸리티 + 데이터 파일
- [ ] Supabase 클라이언트 설정
- [ ] Device ID 유틸리티
- [ ] 공통 UI 컴포넌트
  - [ ] Button (primary, secondary, ghost variants)
  - [ ] Card (glass 스타일)
  - [ ] Input (검색용)
  - [ ] Modal (별칭 수정용)
  - [ ] Skeleton (로딩 상태)
  - [ ] ErrorMessage
- [ ] 타입 정의

### Phase 3: 엔티티 구현 (entities/)
- [ ] Location 엔티티 (모델, LocationCard UI)
- [ ] Weather 엔티티 (모델, WeatherIcon UI)
- [ ] Favorite 엔티티 (모델, FavoriteCard UI)

### Phase 4: 기능 구현 (features/)
- [ ] 위치 감지 기능
  - [ ] useGeolocation hook
  - [ ] 권한 요청 UI
  - [ ] 기본 위치(서울) fallback
- [ ] 장소 검색 기능
  - [ ] useLocationSearch hook
  - [ ] SearchInput 컴포넌트
  - [ ] SearchResults 드롭다운
- [ ] 날씨 조회 기능
  - [ ] useCurrentWeather hook
  - [ ] useHourlyForecast hook
  - [ ] useDailyForecast hook
  - [ ] useWeeklyForecast hook
- [ ] 즐겨찾기 기능
  - [ ] useFavorites hook
  - [ ] useAddFavorite mutation
  - [ ] useRemoveFavorite mutation
  - [ ] useUpdateAlias mutation
  - [ ] 6개 제한 로직

### Phase 5: 위젯 구현 (widgets/)
- [ ] CurrentWeatherCard - 현재 날씨 대형 카드
- [ ] HourlyForecastList - 시간대별 예보 (가로 스크롤)
- [ ] WeeklyForecastList - 주간 예보 리스트
- [ ] FavoritesList - 즐겨찾기 카드 그리드 (최대 6개)
- [ ] SearchBar - 검색창 + 자동완성

### Phase 6: 페이지 구현 (pages/)
- [ ] HomePage
  - [ ] 현재 위치 날씨
  - [ ] 즐겨찾기 목록
  - [ ] 검색 바
- [ ] SearchPage
  - [ ] 검색 결과 목록
  - [ ] 장소 선택 시 날씨 표시
- [ ] DetailPage
  - [ ] 전체 날씨 정보
  - [ ] 즐겨찾기 추가/제거 버튼
  - [ ] 별칭 수정

### Phase 7: UI/UX 완성
- [ ] 글래스모피즘 스타일 적용
- [ ] 동적 배경 (날씨 상태별 7가지)
- [ ] 반응형 디자인
  - [ ] Mobile (< 768px)
  - [ ] Tablet (768px - 1024px)
  - [ ] Desktop (>= 1024px)
- [ ] 로딩 상태 (Skeleton UI)
  - [ ] WeatherCardSkeleton
  - [ ] ForecastListSkeleton
  - [ ] FavoriteCardSkeleton
- [ ] 에러 상태 처리 (ErrorMessage)
- [ ] 애니메이션/트랜지션
  - [ ] 페이지 전환
  - [ ] 카드 hover 효과
  - [ ] 날씨 아이콘 애니메이션

### Phase 8: 테스트 구현
- [ ] Vitest 설정
- [ ] 단위 테스트 (목표 커버리지: 70%+)
  - [ ] coordinate/converter.ts
  - [ ] device-id/index.ts
  - [ ] API 응답 파싱 함수
- [ ] 통합 테스트
  - [ ] useCurrentWeather hook
  - [ ] useFavorites hook
  - [ ] SearchBar 컴포넌트
- [ ] Playwright E2E 테스트
  - [ ] 시나리오 1: 앱 첫 진입 → 위치 권한 → 현재 날씨 표시
  - [ ] 시나리오 2: 장소 검색 → 결과 선택 → 날씨 표시
  - [ ] 시나리오 3: 즐겨찾기 추가 → 별칭 수정 → 삭제
  - [ ] 시나리오 4: 즐겨찾기 6개 제한 확인
  - [ ] 시나리오 5: 네트워크 에러 시 에러 메시지 표시

### Phase 9: 문서화 및 마무리
- [ ] README.md 작성
  - [ ] 프로젝트 소개
  - [ ] 실행 방법 (개발 / 빌드)
  - [ ] 구현 기능 설명
  - [ ] 기술적 의사결정 및 이유
  - [ ] 사용 기술 스택
  - [ ] 폴더 구조 설명
  - [ ] 환경변수 설명
- [ ] 코드 정리
- [ ] 최종 테스트

---

## Supabase 스키마

### favorites 테이블
```sql
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT NOT NULL,
  location_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  sido TEXT NOT NULL,
  sigungu TEXT,
  dong TEXT,
  nx INTEGER NOT NULL,
  ny INTEGER NOT NULL,
  alias TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 디바이스당 최대 6개 제한을 위한 인덱스
CREATE INDEX idx_favorites_device_id ON favorites(device_id);

-- 디바이스 ID + 정렬 순서 복합 인덱스
CREATE INDEX idx_favorites_device_order ON favorites(device_id, order_index);

-- 중복 방지 (같은 디바이스에서 같은 장소 추가 불가)
CREATE UNIQUE INDEX idx_favorites_unique ON favorites(device_id, location_name);

-- RLS 활성화
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- 모든 사용자가 자신의 device_id로 조회/수정 가능
CREATE POLICY "Anyone can manage their favorites"
ON favorites FOR ALL
USING (true)
WITH CHECK (true);
```

### 즐겨찾기 개수 제한 함수
```sql
CREATE OR REPLACE FUNCTION check_favorites_limit()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM favorites WHERE device_id = NEW.device_id) >= 6 THEN
    RAISE EXCEPTION 'Maximum 6 favorites allowed per device';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER favorites_limit_trigger
BEFORE INSERT ON favorites
FOR EACH ROW
EXECUTE FUNCTION check_favorites_limit();
```

---

## 핵심 기술적 의사결정

### 1. FSD 아키텍처 선택 이유
- 기능 단위로 코드 분리하여 확장성 확보
- 레이어 간 명확한 의존성 규칙으로 유지보수성 향상
- 평가자가 코드 구조를 쉽게 파악 가능

### 2. TanStack Query 활용
- 기상청 API별 최적화된 캐싱 전략 적용
- 자동 리페칭으로 데이터 실시간성 확보
- 로딩/에러 상태 관리 간소화
- 중복 요청 자동 제거

### 3. Supabase 선택 이유
- device_id 기반 익명 인증으로 간편한 사용
- PostgreSQL 기반으로 복잡한 쿼리 지원
- Trigger로 비즈니스 로직(6개 제한) 구현
- 실시간 동기화 가능성 (추후 확장)

### 4. 글래스모피즘 + 동적 배경
- 날씨 앱의 시각적 특성을 살린 모던한 UX
- Tailwind의 backdrop-blur, bg-opacity로 구현
- 날씨 상태별 7가지 그라디언트 배경

### 5. Vite 선택 이유
- 빠른 개발 서버 시작 (HMR)
- 최적화된 프로덕션 빌드
- TypeScript, React 기본 지원

---

## 리스크 및 대응 방안

| 리스크 | 대응 방안 |
|--------|----------|
| 기상청 API 호출 제한 (일 1,000회) | TanStack Query 캐싱 + staleTime 최적화 |
| 격자좌표 매핑 누락 | 상위 행정구역 좌표로 fallback |
| 위치 권한 거부 | 기본 위치(서울시청) 설정 + 검색 유도 UI |
| 모바일 성능 | React.lazy로 코드 스플리팅, 이미지 최적화 |
| API 서버 다운 | 에러 UI 표시 + 재시도 버튼 |
| Device ID 유실 | 새 ID 생성 + 즐겨찾기 초기화 안내 |

---

## 성능 목표

| 지표 | 목표 |
|------|------|
| Lighthouse Performance | 80+ |
| First Contentful Paint | < 1.5s |
| Time to Interactive | < 3s |
| 번들 크기 (gzip) | < 200KB |

---

## 접근성 (a11y) 요구사항

- 키보드 네비게이션 지원 (Tab, Enter, Escape)
- ARIA 레이블 적용 (버튼, 입력 필드)
- 색상 대비 4.5:1 이상 (WCAG AA)
- 스크린 리더 호환 (날씨 정보 텍스트 제공)

---

## 다음 단계

계획이 승인되면 Phase 1부터 순차적으로 구현을 시작합니다.
`/sisyphus` 명령어로 실행 모드로 전환하여 구현을 진행할 수 있습니다.
