import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (email: string, name: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  updateProfile: (name: string, avatar: string) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('kanban-user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (email: string, password: string) => {
    // Get registered users from localStorage
    const usersJSON = localStorage.getItem('kanban-users');
    const users: User[] = usersJSON ? JSON.parse(usersJSON) : [];
    
    // Find user with matching email
    const foundUser = users.find(u => u.email === email);
    
    if (!foundUser) {
      return { success: false, error: '등록되지 않은 이메일입니다.' };
    }
    
    // Check password
    if (foundUser.password !== password) {
      return { success: false, error: '비밀번호가 일치하지 않습니다.' };
    }
    
    // Login successful
    const userToStore = { ...foundUser };
    delete userToStore.password; // Don't store password in session
    setUser(userToStore);
    localStorage.setItem('kanban-user', JSON.stringify(userToStore));
    return { success: true };
  };

  const signup = (email: string, name: string, password: string) => {
    // Get existing users
    const usersJSON = localStorage.getItem('kanban-users');
    const users: User[] = usersJSON ? JSON.parse(usersJSON) : [];
    
    // Check if email already exists
    if (users.some(u => u.email === email)) {
      return { success: false, error: '이미 등록된 이메일입니다.' };
    }
    
    // Create new user
    const newUser: User = {
      id: uuidv4(),
      email,
      name,
      password, // Store password (in real app, use hashing)
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
    };
    
    // Save to users list
    users.push(newUser);
    localStorage.setItem('kanban-users', JSON.stringify(users));
    
    // Also set as current user (without password in session)
    const userToStore = { ...newUser };
    delete userToStore.password;
    setUser(userToStore);
    localStorage.setItem('kanban-user', JSON.stringify(userToStore));
    
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('kanban-user');
  };

  const updateProfile = (name: string, avatar: string) => {
    if (!user) return;
    
    const updatedUser = { ...user, name, avatar };
    setUser(updatedUser);
    localStorage.setItem('kanban-user', JSON.stringify(updatedUser));
    
    // Also update in the users list
    const usersJSON = localStorage.getItem('kanban-users');
    if (usersJSON) {
      const users: User[] = JSON.parse(usersJSON);
      const userIndex = users.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], name, avatar };
        localStorage.setItem('kanban-users', JSON.stringify(users));
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateProfile, isAuthenticated: !!user }}>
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
