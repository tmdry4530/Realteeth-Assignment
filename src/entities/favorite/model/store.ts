import { create } from 'zustand';
import type { Favorite, Location } from '@/shared/types';
import { MAX_FAVORITES } from '@/shared/config/constants';
import { getDeviceId } from '@/shared/lib/device-id';
import { supabase } from '@/shared/lib/supabase';

interface FavoriteState {
  favorites: Favorite[];
  isLoading: boolean;
  error: string | null;

  loadFavorites: () => Promise<void>;
  addFavorite: (location: Location, alias?: string) => Promise<boolean>;
  removeFavorite: (id: string) => Promise<void>;
  updateAlias: (id: string, alias: string) => Promise<void>;
  reorderFavorites: (favorites: Favorite[]) => Promise<void>;
}

export const useFavoriteStore = create<FavoriteState>((set, get) => ({
  favorites: [],
  isLoading: false,
  error: null,

  loadFavorites: async () => {
    set({ isLoading: true, error: null });
    try {
      const deviceId = getDeviceId();
      const { data, error } = await supabase
        .from('favorites')
        .select('*')
        .eq('device_id', deviceId)
        .order('order_index', { ascending: true });

      if (error) throw error;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const favorites: Favorite[] = (data || []).map((row: any) => ({
        id: row.id,
        address: row.address,
        alias: row.alias,
        nx: row.nx,
        ny: row.ny,
        orderIndex: row.order_index,
        createdAt: new Date(row.created_at),
      }));

      set({ favorites, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '즐겨찾기 로드 실패',
        isLoading: false,
      });
    }
  },

  addFavorite: async (location, alias) => {
    const { favorites } = get();

    if (favorites.length >= MAX_FAVORITES) {
      set({ error: `최대 ${MAX_FAVORITES}개까지만 등록 가능합니다.` });
      return false;
    }

    // 중복 확인
    if (favorites.some((f) => f.address === location.address)) {
      set({ error: '이미 등록된 지역입니다.' });
      return false;
    }

    set({ isLoading: true, error: null });
    try {
      const deviceId = getDeviceId();
      const { data, error } = await supabase
        .from('favorites')
        .insert({
          device_id: deviceId,
          address: location.address,
          alias: alias || null,
          nx: location.nx,
          ny: location.ny,
          order_index: favorites.length,
        })
        .select()
        .single();

      if (error) throw error;

      const newFavorite: Favorite = {
        id: data.id,
        address: data.address,
        alias: data.alias,
        nx: data.nx,
        ny: data.ny,
        orderIndex: data.order_index,
        createdAt: new Date(data.created_at),
      };

      set({
        favorites: [...favorites, newFavorite],
        isLoading: false,
      });

      return true;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '즐겨찾기 추가 실패',
        isLoading: false,
      });
      return false;
    }
  },

  removeFavorite: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase.from('favorites').delete().eq('id', id);

      if (error) throw error;

      const { favorites } = get();
      set({
        favorites: favorites.filter((f) => f.id !== id),
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '즐겨찾기 삭제 실패',
        isLoading: false,
      });
    }
  },

  updateAlias: async (id, alias) => {
    set({ isLoading: true, error: null });
    try {
      const { error } = await supabase
        .from('favorites')
        .update({ alias: alias || null })
        .eq('id', id);

      if (error) throw error;

      const { favorites } = get();
      set({
        favorites: favorites.map((f) => (f.id === id ? { ...f, alias } : f)),
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '별칭 수정 실패',
        isLoading: false,
      });
    }
  },

  reorderFavorites: async (newFavorites) => {
    set({ favorites: newFavorites, isLoading: true, error: null });
    try {
      const updates = newFavorites.map((f, index) => ({
        id: f.id,
        order_index: index,
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from('favorites')
          .update({ order_index: update.order_index })
          .eq('id', update.id);

        if (error) throw error;
      }

      set({ isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '순서 변경 실패',
        isLoading: false,
      });
    }
  },
}));
