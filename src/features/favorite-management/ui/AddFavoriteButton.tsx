import { useState } from 'react';
import { Button, Modal, ModalTitle, Input, Spinner } from '@/shared/ui';
import { useFavoriteStore } from '@/entities/favorite';
import { useLocationStore } from '@/entities/location';
import { MAX_FAVORITES } from '@/shared/config/constants';
import { cn } from '@/shared/lib/utils';

interface AddFavoriteButtonProps {
  className?: string;
}

export function AddFavoriteButton({ className }: AddFavoriteButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [alias, setAlias] = useState('');
  const { currentLocation } = useLocationStore();
  const { favorites, addFavorite, isLoading, error } = useFavoriteStore();

  const isMaxReached = favorites.length >= MAX_FAVORITES;
  const isAlreadyFavorite = favorites.some((f) => f.address === currentLocation?.address);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLocation) return;

    const success = await addFavorite(currentLocation, alias.trim() || undefined);
    if (success) {
      setIsModalOpen(false);
      setAlias('');
    }
  };

  if (!currentLocation || currentLocation.address === '현재 위치') {
    return null;
  }

  return (
    <>
      <Button
        variant="ghost"
        onClick={() => setIsModalOpen(true)}
        disabled={isMaxReached || isAlreadyFavorite}
        className={cn('flex items-center gap-2', className)}
        title={
          isMaxReached
            ? `최대 ${MAX_FAVORITES}개까지 등록 가능`
            : isAlreadyFavorite
              ? '이미 즐겨찾기에 등록됨'
              : '즐겨찾기에 추가'
        }
      >
        <svg
          className={cn('w-5 h-5', isAlreadyFavorite && 'fill-yellow-400 text-yellow-400')}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
          />
        </svg>
      </Button>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <ModalTitle>즐겨찾기 추가</ModalTitle>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <p className="text-white/80 mb-2">지역: {currentLocation.address}</p>
            <Input
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="별칭 (선택사항)"
              maxLength={20}
            />
          </div>

          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

          <div className="flex gap-2 justify-end">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              취소
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Spinner size="sm" /> : '추가'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
