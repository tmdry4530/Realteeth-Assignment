import { cn } from '@/shared/lib/utils';

interface WeatherIconProps {
  sky: number;
  precipitationType: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  animated?: boolean;
}

export function WeatherIcon({
  sky,
  precipitationType,
  size = 'md',
  className,
  animated = true,
}: WeatherIconProps) {
  const sizes = {
    sm: 32,
    md: 48,
    lg: 80,
    xl: 120,
  };

  const iconSize = sizes[size];

  const getWeatherType = (): 'sun' | 'partlyCloudy' | 'cloudy' | 'rain' | 'snow' | 'sleet' => {
    // 강수 타입 우선
    if (precipitationType > 0) {
      switch (precipitationType) {
        case 1:
        case 4:
        case 5:
          return 'rain';
        case 2:
        case 6:
          return 'sleet';
        case 3:
        case 7:
          return 'snow';
        default:
          return 'rain';
      }
    }

    // 하늘 상태
    switch (sky) {
      case 1:
        return 'sun';
      case 3:
        return 'partlyCloudy';
      case 4:
        return 'cloudy';
      default:
        return 'sun';
    }
  };

  const weatherType = getWeatherType();

  return (
    <div
      className={cn('flex items-center justify-center', className)}
      style={{ width: iconSize, height: iconSize }}
    >
      {weatherType === 'sun' && <SunIcon size={iconSize} animated={animated} />}
      {weatherType === 'partlyCloudy' && <PartlyCloudyIcon size={iconSize} animated={animated} />}
      {weatherType === 'cloudy' && <CloudyIcon size={iconSize} animated={animated} />}
      {weatherType === 'rain' && <RainIcon size={iconSize} animated={animated} />}
      {weatherType === 'snow' && <SnowIcon size={iconSize} animated={animated} />}
      {weatherType === 'sleet' && <SleetIcon size={iconSize} animated={animated} />}
    </div>
  );
}

interface IconProps {
  size: number;
  animated: boolean;
}

function SunIcon({ size, animated }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={animated ? 'animate-sun-pulse' : ''}
    >
      {/* Sun rays */}
      <g className={animated ? 'animate-sun-spin origin-center' : ''} style={{ transformOrigin: '50px 50px' }}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <line
            key={angle}
            x1="50"
            y1="15"
            x2="50"
            y2="25"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${angle} 50 50)`}
          />
        ))}
      </g>
      {/* Sun body */}
      <circle cx="50" cy="50" r="20" fill="#FBBF24" />
      <circle cx="50" cy="50" r="16" fill="#FCD34D" />
      <circle cx="44" cy="44" r="4" fill="#FEF3C7" opacity="0.6" />
    </svg>
  );
}

function PartlyCloudyIcon({ size, animated }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {/* Sun behind */}
      <g className={animated ? 'animate-sun-pulse' : ''}>
        <circle cx="35" cy="35" r="15" fill="#FBBF24" />
        <circle cx="35" cy="35" r="12" fill="#FCD34D" />
      </g>
      {/* Cloud in front */}
      <g className={animated ? 'animate-cloud-float' : ''}>
        <ellipse cx="60" cy="60" rx="25" ry="18" fill="white" opacity="0.9" />
        <ellipse cx="45" cy="55" rx="18" ry="14" fill="white" opacity="0.9" />
        <ellipse cx="70" cy="55" rx="15" ry="12" fill="white" opacity="0.9" />
        <ellipse cx="55" cy="48" rx="12" ry="10" fill="white" opacity="0.9" />
      </g>
    </svg>
  );
}

function CloudyIcon({ size, animated }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {/* Back cloud */}
      <g className={animated ? 'animate-cloud-float' : ''} style={{ animationDelay: '0.5s' }}>
        <ellipse cx="35" cy="45" rx="20" ry="15" fill="#94A3B8" />
        <ellipse cx="25" cy="40" rx="15" ry="12" fill="#94A3B8" />
        <ellipse cx="45" cy="38" rx="12" ry="10" fill="#94A3B8" />
      </g>
      {/* Front cloud */}
      <g className={animated ? 'animate-cloud-float' : ''}>
        <ellipse cx="55" cy="58" rx="25" ry="18" fill="#CBD5E1" />
        <ellipse cx="40" cy="52" rx="18" ry="14" fill="#CBD5E1" />
        <ellipse cx="65" cy="50" rx="15" ry="12" fill="#CBD5E1" />
        <ellipse cx="50" cy="45" rx="12" ry="10" fill="#E2E8F0" />
      </g>
    </svg>
  );
}

function RainIcon({ size, animated }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {/* Cloud */}
      <g className={animated ? 'animate-cloud-float' : ''}>
        <ellipse cx="50" cy="35" rx="28" ry="20" fill="#64748B" />
        <ellipse cx="30" cy="30" rx="20" ry="15" fill="#64748B" />
        <ellipse cx="65" cy="28" rx="18" ry="14" fill="#64748B" />
        <ellipse cx="45" cy="22" rx="14" ry="12" fill="#94A3B8" />
      </g>
      {/* Rain drops */}
      {[
        { x: 30, delay: 0 },
        { x: 45, delay: 0.2 },
        { x: 60, delay: 0.4 },
        { x: 38, delay: 0.6 },
        { x: 52, delay: 0.3 },
      ].map((drop, i) => (
        <line
          key={i}
          x1={drop.x}
          y1="55"
          x2={drop.x - 3}
          y2="75"
          stroke="#60A5FA"
          strokeWidth="3"
          strokeLinecap="round"
          className={animated ? 'animate-rain-drop' : ''}
          style={{ animationDelay: `${drop.delay}s` }}
        />
      ))}
    </svg>
  );
}

function SnowIcon({ size, animated }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {/* Cloud */}
      <g className={animated ? 'animate-cloud-float' : ''}>
        <ellipse cx="50" cy="30" rx="28" ry="18" fill="#94A3B8" />
        <ellipse cx="30" cy="25" rx="18" ry="14" fill="#94A3B8" />
        <ellipse cx="65" cy="23" rx="16" ry="12" fill="#94A3B8" />
        <ellipse cx="45" cy="18" rx="12" ry="10" fill="#CBD5E1" />
      </g>
      {/* Snowflakes */}
      {[
        { x: 30, y: 55, delay: 0 },
        { x: 50, y: 60, delay: 0.5 },
        { x: 70, y: 52, delay: 1 },
        { x: 40, y: 70, delay: 1.5 },
        { x: 60, y: 75, delay: 0.8 },
      ].map((flake, i) => (
        <g
          key={i}
          transform={`translate(${flake.x}, ${flake.y})`}
          className={animated ? 'animate-snow-fall' : ''}
          style={{ animationDelay: `${flake.delay}s`, transformOrigin: `${flake.x}px ${flake.y}px` }}
        >
          <circle r="3" fill="white" />
        </g>
      ))}
    </svg>
  );
}

function SleetIcon({ size, animated }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {/* Cloud */}
      <g className={animated ? 'animate-cloud-float' : ''}>
        <ellipse cx="50" cy="30" rx="28" ry="18" fill="#64748B" />
        <ellipse cx="30" cy="25" rx="18" ry="14" fill="#64748B" />
        <ellipse cx="65" cy="23" rx="16" ry="12" fill="#64748B" />
      </g>
      {/* Mixed precipitation */}
      {[
        { x: 35, type: 'rain', delay: 0 },
        { x: 50, type: 'snow', delay: 0.3 },
        { x: 65, type: 'rain', delay: 0.6 },
        { x: 42, type: 'snow', delay: 0.9 },
        { x: 58, type: 'rain', delay: 0.4 },
      ].map((drop, i) =>
        drop.type === 'rain' ? (
          <line
            key={i}
            x1={drop.x}
            y1="50"
            x2={drop.x - 2}
            y2="68"
            stroke="#60A5FA"
            strokeWidth="2.5"
            strokeLinecap="round"
            className={animated ? 'animate-rain-drop' : ''}
            style={{ animationDelay: `${drop.delay}s` }}
          />
        ) : (
          <circle
            key={i}
            cx={drop.x}
            cy="60"
            r="2.5"
            fill="white"
            className={animated ? 'animate-snow-fall' : ''}
            style={{ animationDelay: `${drop.delay}s` }}
          />
        )
      )}
    </svg>
  );
}
