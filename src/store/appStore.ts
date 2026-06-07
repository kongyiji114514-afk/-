import { create } from 'zustand';
import { Post } from '@/types';
import { storage } from '@/utils/storage';

interface AppState {
  posts: Post[];
  totalViews: number;
  onlineCount: number;
  isLoading: boolean;
  lastUpdate: number;
  loadData: () => Promise<void>;
  refreshData: () => Promise<void>;
  setPosts: (posts: Post[]) => Promise<void>;
  updateOnlineCount: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  posts: [],
  totalViews: 0,
  onlineCount: 1,
  isLoading: false,
  lastUpdate: 0,

  loadData: async () => {
    set({ isLoading: true });
    try {
      const [posts, totalViews] = await Promise.all([
        storage.getPosts(),
        storage.getTotalViews()
      ]);
      
      // 获取在线人数
      const onlineCount = await storage.getOnlineCount();
      
      set({ posts, totalViews, onlineCount, isLoading: false, lastUpdate: Date.now() });
    } catch (error) {
      console.error('加载数据失败:', error);
      set({ isLoading: false });
    }
  },

  refreshData: async () => {
    await get().loadData();
  },

  setPosts: async (posts: Post[]) => {
    await storage.savePosts(posts);
    set({ posts, lastUpdate: Date.now() });
  },

  updateOnlineCount: async () => {
    try {
      const count = await storage.sendHeartbeat();
      set({ onlineCount: count });
    } catch (error) {
      console.error('更新在线人数失败:', error);
    }
  }
}));
