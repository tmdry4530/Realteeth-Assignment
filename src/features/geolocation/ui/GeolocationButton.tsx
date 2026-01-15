import { useState, useEffect } from 'react';
import { getCurrentPosition, checkGeolocationPermission, reverseGeocode } from '@/shared/lib/geolocation';
import { useLocationStore } from '@/entities/location';
import { cn } from '@/shared/lib/utils';
import { toast } from '@/shared/ui';

interface GeolocationButtonProps {
  className?: string;
  compact?: boolean;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export function GeolocationButton({
  className,
  compact = false,
  onSuccess,
  onError,
}: GeolocationButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [permissionState, setPermissionState] = useState<PermissionState | null>(null);
  const { isUsingGeolocation, setGeolocationCoords, setGeolocationError } = useLocationStore();

  // Check permission state on mount
  useEffect(() => {
    checkGeolocationPermission().then(setPermissionState);
  }, []);

  const handleClick = async () => {
    if (isLoading) return;

    setIsLoading(true);
    setShowSuccess(false);
    setShowError(false);

    try {
      const permission = await checkGeolocationPermission();
      setPermissionState(permission);

      if (permission === 'denied') {
        const errorMsg = '위치 접근 권한이 거부되었습니다.';
        setGeolocationError(errorMsg);
        setShowError(true);
        onError?.(errorMsg);
        toast(errorMsg, 'error');
        setTimeout(() => setShowError(false), 3000);
        return;
      }

      const result = await getCurrentPosition();

      // 역지오코딩으로 주소 가져오기
      const address = await reverseGeocode(result.latitude, result.longitude);
      setGeolocationCoords(result.grid, result.latitude, result.longitude, address || undefined);

      setShowSuccess(true);
      onSuccess?.();
      toast(address ? `${address}` : '현재 위치를 확인했습니다', 'success');
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      const errorMsg = (error as { message: string }).message || '위치를 가져올 수 없습니다.';
      setGeolocationError(errorMsg);
      setShowError(true);
      onError?.(errorMsg);
      toast(errorMsg, 'error');
      setTimeout(() => setShowError(false), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const getButtonState = () => {
    if (isLoading) return 'loading';
    if (showSuccess) return 'success';
    if (showError) return 'error';
    if (isUsingGeolocation) return 'active';
    return 'idle';
  };

  const state = getButtonState();

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className={cn(
        'relative glass-button touch-target flex items-center justify-center gap-2 transition-all duration-300',
        compact ? 'p-3' : 'px-4 py-2.5',
        state === 'active' && 'ring-2 ring-blue-400/50 bg-blue-500/20',
        state === 'success' && 'ring-2 ring-green-400/50 bg-green-500/20',
        state === 'error' && 'ring-2 ring-red-400/50 bg-red-500/20',
        className
      )}
      aria-label="현재 위치 사용"
    >
      {/* GPS Icon with animations */}
      <div className="relative">
        {/* Pulse ring when active */}
        {(state === 'active' || isLoading) && (
          <span className="absolute inset-0 rounded-full animate-ping bg-blue-400/30" />
        )}

        {/* Main icon */}
        <svg
          className={cn(
            'w-5 h-5 transition-all duration-300',
            state === 'loading' && 'animate-pulse text-blue-400',
            state === 'active' && 'text-blue-400',
            state === 'success' && 'text-green-400',
            state === 'error' && 'text-red-400',
            state === 'idle' && 'text-white/80'
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          {state === 'success' ? (
            // Checkmark
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          ) : state === 'error' ? (
            // X mark
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            // GPS/Crosshair icon
            <>
              <circle cx="12" cy="12" r="3" strokeWidth={2} />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 2v4m0 12v4M2 12h4m12 0h4"
              />
            </>
          )}
        </svg>
      </div>

      {/* Text label (hidden in compact mode) */}
      {!compact && (
        <span
          className={cn(
            'text-sm font-medium transition-colors duration-300',
            state === 'loading' && 'text-blue-300',
            state === 'active' && 'text-blue-300',
            state === 'success' && 'text-green-300',
            state === 'error' && 'text-red-300',
            state === 'idle' && 'text-white/80'
          )}
        >
          {state === 'loading' && '확인 중...'}
          {state === 'success' && '위치 확인됨'}
          {state === 'error' && '오류 발생'}
          {state === 'active' && '현재 위치'}
          {state === 'idle' && '현재 위치'}
        </span>
      )}

      {/* Permission denied indicator */}
      {permissionState === 'denied' && state === 'idle' && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-slate-900" />
      )}
    </button>
  );
}
