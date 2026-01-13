import { useEffect, useState } from 'react';
import { Card, Button, Modal, ModalTitle, Input, Spinner } from '@/shared/ui';
import { useFavoriteStore } from '@/entities/favorite';
import { useLocationStore } from '@/entities/location';
import { useWeatherData } from '@/entities/weather';
import { getShortLocationName, formatTemperature } from '@/shared/lib/utils';
import { cn } from '@/shared/lib/utils';
import type { Favorite } from '@/shared/types';

interface FavoriteListProps {
  className?: string;
}

export function FavoriteList({ className }: FavoriteListProps) {
  const { favorites, isLoading, loadFavorites, removeFavorite, updateAlias } = useFavoriteStore();
  const { setCurrentLocation } = useLocationStore();
  const [editingFavorite, setEditingFavorite] = useState<Favorite | null>(null);
  const [editAlias, setEditAlias] = useState('');

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const handleSelect = (favorite: Favorite) => {
    setCurrentLocation({
      address: favorite.address,
      nx: favorite.nx,
      ny: favorite.ny,
    });
  };

  const handleEditClick = (favorite: Favorite, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingFavorite(favorite);
    setEditAlias(favorite.alias || '');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingFavorite) {
      await updateAlias(editingFavorite.id, editAlias.trim());
      setEditingFavorite(null);
    }
  };

  const handleRemove = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('즐겨찾기에서 삭제하시겠습니까?')) {
      await removeFavorite(id);
    }
  };

  if (isLoading && favorites.length === 0) {
    return (
      <div className={cn('flex justify-center py-8', className)}>
        <Spinner />
      </div>
    );
  }

  if (favorites.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      <h2 className="text-lg font-semibold text-white mb-3">즐겨찾기</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {favorites.map((favorite) => (
          <FavoriteCard
            key={favorite.id}
            favorite={favorite}
            onClick={() => handleSelect(favorite)}
            onEdit={(e) => handleEditClick(favorite, e)}
            onRemove={(e) => handleRemove(favorite.id, e)}
          />
        ))}
      </div>

      <Modal isOpen={!!editingFavorite} onClose={() => setEditingFavorite(null)}>
        <ModalTitle>별칭 수정</ModalTitle>
        <form onSubmit={handleEditSubmit}>
          <div className="mb-4">
            <p className="text-white/80 mb-2">지역: {editingFavorite?.address}</p>
            <Input
              value={editAlias}
              onChange={(e) => setEditAlias(e.target.value)}
              placeholder="별칭 입력"
              maxLength={20}
              autoFocus
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" type="button" onClick={() => setEditingFavorite(null)}>
              취소
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Spinner size="sm" /> : '저장'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

interface FavoriteCardProps {
  favorite: Favorite;
  onClick: () => void;
  onEdit: (e: React.MouseEvent) => void;
  onRemove: (e: React.MouseEvent) => void;
}

function FavoriteCard({ favorite, onClick, onEdit, onRemove }: FavoriteCardProps) {
  const { current, isLoading } = useWeatherData(
    { nx: favorite.nx, ny: favorite.ny },
    favorite.address
  );

  const displayName = favorite.alias || getShortLocationName(favorite.address);

  return (
    <Card
      className="cursor-pointer hover:bg-white/15 transition-colors relative group"
      onClick={onClick}
    >
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
        <button
          onClick={onEdit}
          className="p-1 rounded hover:bg-white/20"
          title="별칭 수정"
        >
          <svg className="w-4 h-4 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
            />
          </svg>
        </button>
        <button
          onClick={onRemove}
          className="p-1 rounded hover:bg-white/20"
          title="삭제"
        >
          <svg className="w-4 h-4 text-white/70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <h3 className="font-medium text-white truncate pr-12">{displayName}</h3>
      {isLoading ? (
        <div className="h-10 flex items-center">
          <Spinner size="sm" />
        </div>
      ) : current ? (
        <div className="mt-2">
          <span className="text-2xl font-bold text-white">
            {formatTemperature(current.temperature)}
          </span>
        </div>
      ) : (
        <div className="mt-2 text-white/50 text-sm">데이터 없음</div>
      )}
    </Card>
  );
}
