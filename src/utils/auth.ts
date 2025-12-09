import { getCurrentUser, loginUser, logoutUser, saveUser, User } from './storage';

export const isAuthenticated = (): boolean => {
  return getCurrentUser() !== null;
};

export const getUser = (): User | null => {
  return getCurrentUser();
};

export const login = (email: string, password: string): { success: boolean; error?: string } => {
  if (!email || !password) {
    return { success: false, error: 'Email and password are required' };
  }
  
  const user = loginUser(email, password);
  if (user) {
    return { success: true };
  }
  return { success: false, error: 'Invalid email or password' };
};

export const register = (
  username: string,
  email: string,
  password: string
): { success: boolean; error?: string } => {
  if (!username || !email || !password) {
    return { success: false, error: 'All fields are required' };
  }
  
  if (username.length < 3) {
    return { success: false, error: 'Username must be at least 3 characters' };
  }
  
  if (password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters' };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { success: false, error: 'Please enter a valid email address' };
  }
  
  const newUser: User = {
    username,
    email,
    password,
    createdAt: new Date().toISOString(),
  };
  
  const success = saveUser(newUser);
  if (success) {
    loginUser(email, password);
    return { success: true };
  }
  return { success: false, error: 'Username or email already exists' };
};

export const logout = (): void => {
  logoutUser();
};
