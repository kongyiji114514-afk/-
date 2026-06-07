import { User, Post, SiteConfig } from '@/types';

// 动态获取API地址，基于当前访问的主机
const getApiBase = () => {
  const hostname = window.location.hostname;
  return `http://${hostname}:36036`;
};

const API_URL = getApiBase() + '/api';

interface ServerData {
  users: User[];
  posts: Post[];
  totalViews: number;
  siteConfig: SiteConfig;
  votedPostIds: string[];
}

let cachedData: ServerData | null = null;
let lastFetchTime = 0;
const CACHE_TTL = 1000; // 1秒缓存

// 会话ID用于在线统计
const getSessionId = () => {
  let sessionId = sessionStorage.getItem('sessionId');
  if (!sessionId) {
    sessionId = 'user_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
    sessionStorage.setItem('sessionId', sessionId);
  }
  return sessionId;
};

const fetchData = async (force = false): Promise<ServerData> => {
  const now = Date.now();
  if (!force && cachedData && (now - lastFetchTime) < CACHE_TTL) {
    return cachedData;
  }
  
  try {
    const response = await fetch(`${API_URL}/data`);
    if (response.ok) {
      cachedData = await response.json();
      lastFetchTime = now;
      return cachedData;
    }
  } catch (error) {
    console.error('获取数据失败:', error);
    if (cachedData) return cachedData;
  }
  
  throw new Error('无法获取数据');
};

const saveData = async (data: ServerData) => {
  try {
    const response = await fetch(`${API_URL}/data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      cachedData = data;
      lastFetchTime = Date.now();
    }
  } catch (error) {
    console.error('保存数据失败:', error);
  }
};

// 在线人数统计
let onlineCount = 1; // 默认1

export const storage = {
  getUsers: async (): Promise<User[]> => {
    const data = await fetchData();
    return data.users;
  },

  saveUsers: async (users: User[]) => {
    const data = await fetchData();
    await saveData({ ...data, users });
  },

  getPosts: async (): Promise<Post[]> => {
    const data = await fetchData();
    return data.posts;
  },

  savePosts: async (posts: Post[]) => {
    const data = await fetchData();
    await saveData({ ...data, posts });
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem('happy_community_current_user');
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem('happy_community_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('happy_community_current_user');
    }
  },

  getTotalViews: async (): Promise<number> => {
    const data = await fetchData();
    return data.totalViews;
  },

  incrementViews: async (): Promise<number> => {
    const data = await fetchData();
    const newTotal = data.totalViews + 1;
    await saveData({ ...data, totalViews: newTotal });
    return newTotal;
  },

  getSiteConfig: async (): Promise<SiteConfig> => {
    const data = await fetchData();
    return data.siteConfig;
  },

  saveSiteConfig: async (config: SiteConfig) => {
    const data = await fetchData();
    await saveData({ ...data, siteConfig: config });
  },

  getVotedPostIds: async (): Promise<string[]> => {
    const data = await fetchData();
    return data.votedPostIds;
  },

  saveVotedPostIds: async (ids: string[]) => {
    const data = await fetchData();
    await saveData({ ...data, votedPostIds: ids });
  },

  hasVoted: async (postId: string): Promise<boolean> => {
    const ids = await storage.getVotedPostIds();
    return ids.includes(postId);
  },

  markVoted: async (postId: string) => {
    const ids = await storage.getVotedPostIds();
    if (!ids.includes(postId)) {
      await storage.saveVotedPostIds([...ids, postId]);
    }
  },

  refreshData: async () => {
    await fetchData(true);
  },

  initMockData: async () => {
    await fetchData(true);
  },

  // 在线人数统计
  sendHeartbeat: async (): Promise<number> => {
    try {
      const sessionId = getSessionId();
      const response = await fetch(`${API_URL}/heartbeat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      });
      
      if (response.ok) {
        const data = await response.json();
        onlineCount = data.onlineCount || 1;
        return onlineCount;
      }
    } catch (error) {
      console.error('发送心跳失败:', error);
    }
    return onlineCount;
  },

  getOnlineCount: async (): Promise<number> => {
    try {
      const response = await fetch(`${API_URL}/online`);
      if (response.ok) {
        const data = await response.json();
        onlineCount = data.onlineCount || 1;
        return onlineCount;
      }
    } catch (error) {
      console.error('获取在线人数失败:', error);
    }
    return onlineCount;
  }
};
