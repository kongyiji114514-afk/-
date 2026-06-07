export interface User {
  id: string;
  username: string;
  password: string;
}

export interface VoteOption {
  id: string;
  text: string;
  count: number;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt?: string;
  category: 'daily' | 'note' | 'vote' | 'lost' | 'notification';
  image?: string;
  views: number;
  isPinned: boolean;
  voteOptions?: VoteOption[];
  votedUsers?: string[];
}

export interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

export interface SiteConfig {
  introTitle: string;
  introContent: string;
}
