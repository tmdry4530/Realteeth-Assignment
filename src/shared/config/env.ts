export const env = {
  kmaApiKey: import.meta.env.VITE_KMA_API_KEY as string,
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string,
  kakaoRestApiKey: import.meta.env.VITE_KAKAO_REST_API_KEY as string,
} as const;

// 환경변수 유효성 검사
export function validateEnv(): void {
  const required = ['VITE_KMA_API_KEY', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'];
  const optional = ['VITE_KAKAO_REST_API_KEY'];
  const missing = required.filter((key) => !import.meta.env[key]);

  if (missing.length > 0) {
    console.warn(`Missing environment variables: ${missing.join(', ')}`);
  }

  const missingOptional = optional.filter((key) => !import.meta.env[key]);
  if (missingOptional.length > 0) {
    console.warn(`Missing optional environment variables: ${missingOptional.join(', ')}`);
  }
}
