import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType } from '@/types';
import { storage } from '@/utils/storage';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    storage.initMockData();
    const currentUser = storage.getCurrentUser();
    setUser(currentUser);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const users = await storage.getUsers();
      const foundUser = users.find(u => u.username === username && u.password === password);
      if (foundUser) {
        setUser(foundUser);
        storage.setCurrentUser(foundUser);
        return true;
      }
    } catch (error) {
      console.error('登录失败:', error);
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    storage.setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
