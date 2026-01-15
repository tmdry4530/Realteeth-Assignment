# 날씨 앱 (Weather App)

기상청 API를 활용한 한국 날씨 정보 앱입니다. React 19와 TypeScript로 구축되었으며, 글래스모피즘 디자인을 적용했습니다.

## 주요 기능

- **실시간 날씨 정보**: 기상청 초단기실황/예보 API를 통한 현재 날씨
- **시간별 예보**: 24시간 시간별 날씨 예보
- **주간 예보**: 7일간 날씨 예보 (단기 + 중기 예보 조합)
- **위치 검색**: 한국 전역 시/군/구/동 단위 검색
- **현재 위치**: GPS 기반 현재 위치 날씨 (카카오 역지오코딩으로 주소 표시)
- **즐겨찾기**: 최대 6개 위치 저장 (기기별 익명 저장)
- **반응형 디자인**: 모바일/태블릿/데스크톱 대응

## 기술 스택

- **프레임워크**: React 19 + TypeScript + Vite 7
- **상태 관리**: TanStack Query (서버 상태) + Zustand (클라이언트 상태)
- **스타일링**: Tailwind CSS 4 + 글래스모피즘
- **백엔드**: Supabase (즐겨찾기 저장)
- **테스트**: Vitest + Testing Library + Playwright
- **아키텍처**: Feature-Sliced Design (FSD)

## 실행 방법

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env` 파일을 프로젝트 루트에 생성하세요:

```env
VITE_KMA_API_KEY=your_kma_api_key
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_KAKAO_REST_API_KEY=your_kakao_rest_api_key  # 선택사항
```

#### 기상청 API 키 발급

1. [공공데이터포털](https://data.go.kr/) 접속
2. 회원가입 후 다음 API 활용 신청:
   - 기상청_단기예보 ((구)_동네예보) 조회서비스
   - 기상청_중기예보 조회서비스

#### 카카오 API 키 발급 (선택사항)

GPS 현재 위치 사용 시 주소를 표시하려면 카카오 API 키가 필요합니다.

1. [Kakao Developers](https://developers.kakao.com/) 접속
2. 애플리케이션 생성 후 **REST API 키** 복사

#### Supabase 설정

1. [Supabase](https://supabase.com/)에서 프로젝트 생성
2. SQL Editor에서 다음 쿼리 실행:

```sql
CREATE TABLE IF NOT EXISTS favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id TEXT NOT NULL,
  address TEXT NOT NULL,
  alias TEXT,
  nx INTEGER NOT NULL,
  ny INTEGER NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  UNIQUE(device_id, address)
);

CREATE INDEX idx_favorites_device_id ON favorites(device_id);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own favorites"
ON favorites FOR ALL
USING (true)
WITH CHECK (true);
```

### 3. 개발 서버 실행

```bash
npm run dev
```

### 4. 빌드

```bash
npm run build
```

### 5. 테스트

```bash
npm test          # 감시 모드
npm run test:run  # 단일 실행
```

## 프로젝트 구조 (FSD)

```
src/
├── app/                    # 앱 설정, 프로바이더, 전역 스타일
│   ├── providers/
│   └── styles/
├── pages/                  # 페이지 컴포넌트
│   ├── home/
│   ├── detail/
│   └── search/
├── widgets/                # 독립적인 UI 블록
│   ├── weather-header/
│   ├── current-weather/
│   ├── hourly-forecast/
│   ├── daily-forecast/
│   ├── weekly-forecast/
│   ├── weather-card/
│   ├── search-bar/
│   └── favorites-list/
├── features/               # 사용자 시나리오
│   ├── location-search/
│   ├── location/
│   ├── search/
│   ├── geolocation/
│   ├── weather/
│   ├── favorites/
│   └── favorite-management/
├── entities/               # 비즈니스 엔티티
│   ├── location/
│   ├── weather/
│   └── favorite/
└── shared/                 # 공유 유틸리티
    ├── api/
    ├── config/
    ├── lib/
    │   ├── coordinate/     # 좌표 변환
    │   └── geolocation/    # GPS + 역지오코딩
    ├── types/
    └── ui/
```

## 기술적 결정 사항

### 1. 상태 관리 전략

- **TanStack Query**: 날씨 데이터, 즐겨찾기 등 서버 상태
  - 초단기실황: 10분 캐싱
  - 단기예보: 30분 캐싱
  - 중기예보: 6시간 캐싱
- **Zustand**: 선택된 위치 등 클라이언트 상태

### 2. 기상청 API 활용

4개 API를 조합하여 완전한 날씨 정보 제공:

| API | 용도 | 갱신 주기 |
|-----|------|-----------|
| 초단기실황 | 현재 날씨 | 매시 정각 |
| 초단기예보 | 6시간 예보 | 매시 30분 |
| 단기예보 | 3일 예보 | 1일 8회 |
| 중기예보 | 7일 예보 | 1일 2회 |

### 3. 좌표 변환

기상청 API는 Lambert Conformal Conic (LCC) 투영 좌표계를 사용합니다.
`data/korea_districts.json`에 전국 행정구역별 격자 좌표가 포함되어 있습니다.

### 4. 카카오 역지오코딩 (선택적)

GPS로 얻은 위경도 좌표를 사용자 친화적인 주소로 변환합니다.
- Kakao Local API의 `coord2address` 엔드포인트 사용
- "서울특별시 강남구 역삼동" 형태로 현재 위치 표시
- API 키가 없으면 좌표만 표시

### 5. 익명 즐겨찾기

- `localStorage`에 저장된 기기 UUID로 사용자 식별
- 로그인 없이 최대 6개 위치 저장 가능
- Supabase RLS로 기기별 데이터 격리

### 6. 글래스모피즘 UI

- `backdrop-filter: blur()`를 활용한 반투명 효과
- 날씨 상태에 따른 동적 그라데이션 배경
- 부드러운 전환 애니메이션

## 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run preview` | 빌드 미리보기 |
| `npm run lint` | ESLint 검사 |
| `npm test` | 테스트 (감시 모드) |
| `npm run test:run` | 테스트 (단일 실행) |
| `npm run test:coverage` | 테스트 커버리지 |

## 라이선스

MIT
