
export type Role = 'ADMIN' | 'SELLER';

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: Role;
  createdAt: number;
}

export interface Item {
  id: string;
  sellerId: string;
  sellerName: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  imageUrl: string;
  createdAt: number;
}

export interface Sale {
  id: string;
  itemId: string;
  sellerId: string;
  sellerName: string;
  itemName: string;
  amount: number;
  quantity: number;
  timestamp: number;
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  items: Item[];
  sales: Sale[];
}
