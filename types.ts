export enum UserRole {
  CLIENT = 'CLIENT',
  PRODUCER = 'PRODUCER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string; // For mock auth
  cpf?: string;
  phone?: string;
  pixKey?: string;
}

export interface Photo {
  id: string;
  albumId: string;
  url: string;
  title: string;
  price: number;
  isCover: boolean;
}

export interface Album {
  id: string;
  producerId: string;
  producerName: string; // Denormalized for display
  title: string;
  description: string;
  eventDate: string;
  tags: string[];
  createdAt: string; // ISO Date
  defaultPrice: number;
  coverPhotoUrl?: string;
  photos: Photo[];
}

export interface CartItem {
  photoId: string;
  albumId: string;
  title: string;
  price: number;
  url: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'PENDING' | 'PAID';
  createdAt: string;
  paymentId?: string;
}

export interface Payout {
  id: string;
  producerId: string;
  amount: number;
  status: 'PENDING' | 'PAID';
  date: string;
  transactionId?: string;
}