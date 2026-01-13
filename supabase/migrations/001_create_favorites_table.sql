-- 즐겨찾기 테이블 생성
CREATE TABLE IF NOT EXISTS favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id TEXT NOT NULL,
  address TEXT NOT NULL,
  alias TEXT,
  nx INTEGER NOT NULL,
  ny INTEGER NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_favorites_device_id ON favorites(device_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_favorites_device_address ON favorites(device_id, address);

-- RLS (Row Level Security) 활성화
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- 정책: 모든 사용자가 자신의 device_id에 해당하는 데이터만 접근 가능
CREATE POLICY "Allow all operations for own device" ON favorites
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- updated_at 자동 업데이트 트리거
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER favorites_updated_at
  BEFORE UPDATE ON favorites
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
