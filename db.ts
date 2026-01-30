
import { AppState, User, Item, Sale } from './types';

const DB_KEY = 'marketmaster_db';

const INITIAL_STATE: AppState = {
  currentUser: null,
  users: [
    {
      id: 'admin-001',
      username: 'admin',
      password: 'admin123',
      name: 'System Admin',
      role: 'ADMIN',
      createdAt: Date.now()
    }
  ],
  items: [],
  sales: []
};

export const db = {
  get: (): AppState => {
    const data = localStorage.getItem(DB_KEY);
    return data ? JSON.parse(data) : INITIAL_STATE;
  },
  save: (state: AppState) => {
    localStorage.setItem(DB_KEY, JSON.stringify(state));
  },
  reset: () => {
    localStorage.removeItem(DB_KEY);
    window.location.reload();
  }
};
