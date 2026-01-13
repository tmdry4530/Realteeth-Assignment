import { cn } from '@/shared/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-xl bg-white/10',
        className
      )}
    />
  );
}

export function WeatherCardSkeleton() {
  return (
    <div className="glass-card p-6 space-y-4">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-16 w-24" />
      <div className="flex gap-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-16" />
      </div>
    </div>
  );
}

export function HourlyForecastSkeleton() {
  return (
    <div className="flex gap-3 overflow-x-auto py-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex-shrink-0 glass-card p-3 w-20">
          <Skeleton className="h-4 w-12 mb-2" />
          <Skeleton className="h-8 w-8 mx-auto mb-2 rounded-full" />
          <Skeleton className="h-5 w-10 mx-auto" />
        </div>
      ))}
    </div>
  );
}

export function FavoriteCardSkeleton() {
  return (
    <div className="glass-card p-4 space-y-3">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-10 w-16" />
      <Skeleton className="h-4 w-20" />
    </div>
  );
}
