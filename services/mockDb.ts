import { Album, Order, Photo, User, UserRole } from '../types';
import { INITIAL_ALBUMS_KEY, INITIAL_ORDERS_KEY, INITIAL_USERS_KEY } from '../constants';

// Helper to generate IDs
const uuid = () => Math.random().toString(36).substring(2, 9);

class MockDB {
  constructor() {
    this.ensureDemoData();
  }

  private ensureDemoData() {
    const users = this.getUsers();
    // Only create if no users exist to avoid duplicates on reload
    if (users.length === 0) {
      // Create Demo Users directly
      const demoUsers: User[] = [
        { id: uuid(), name: "Cliente Demo", email: "cliente@demo.com", role: UserRole.CLIENT, phone: "11999999999", cpf: "123.456.789-00" },
        { id: uuid(), name: "Produtor Demo", email: "produtor@demo.com", role: UserRole.PRODUCER, phone: "11988888888", pixKey: "produtor@pix.com" }
      ];
      this.set(INITIAL_USERS_KEY, demoUsers);
    }
  }

  private get<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private set<T>(key: string, data: T[]) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // --- Users ---
  getUsers(): User[] {
    return this.get<User>(INITIAL_USERS_KEY);
  }

  registerUser(name: string, email: string, role: UserRole, password?: string): User {
    const users = this.getUsers();
    if (users.find(u => u.email === email)) throw new Error("Email já cadastrado");
    
    const newUser: User = { id: uuid(), name, email, role, password };
    users.push(newUser);
    this.set(INITIAL_USERS_KEY, users);
    return newUser;
  }

  loginUser(email: string): User | undefined {
    // Simplified login for prototype (no real password check except Admin)
    return this.getUsers().find(u => u.email === email);
  }

  updateUser(user: User) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index !== -1) {
      users[index] = user;
      this.set(INITIAL_USERS_KEY, users);
    }
  }

  // --- Albums ---
  getAlbums(): Album[] {
    const albums = this.get<Album>(INITIAL_ALBUMS_KEY);
    // Filter expired albums (Rule: delete after 30 days)
    const validAlbums = albums.filter(album => {
      const created = new Date(album.createdAt);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - created.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30;
    });
    
    // If we filtered some out, update storage
    if (validAlbums.length !== albums.length) {
      this.set(INITIAL_ALBUMS_KEY, validAlbums);
    }
    return validAlbums;
  }

  createAlbum(producerId: string, producerName: string, title: string, description: string, defaultPrice: number, tags: string[]): Album {
    const newAlbum: Album = {
      id: uuid(),
      producerId,
      producerName,
      title,
      description,
      defaultPrice,
      eventDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      tags,
      photos: []
    };
    const albums = this.getAlbums();
    albums.push(newAlbum);
    this.set(INITIAL_ALBUMS_KEY, albums);
    return newAlbum;
  }

  deleteAlbum(albumId: string) {
    let albums = this.getAlbums();
    albums = albums.filter(a => a.id !== albumId);
    this.set(INITIAL_ALBUMS_KEY, albums);
  }

  addPhotoToAlbum(albumId: string, photo: Omit<Photo, 'id' | 'albumId'>) {
    const albums = this.getAlbums();
    const albumIndex = albums.findIndex(a => a.id === albumId);
    if (albumIndex > -1) {
      const newPhoto: Photo = { ...photo, id: uuid(), albumId };
      albums[albumIndex].photos.push(newPhoto);
      // Auto set cover if first
      if (albums[albumIndex].photos.length === 1 || photo.isCover) {
         albums[albumIndex].coverPhotoUrl = photo.url;
      }
      this.set(INITIAL_ALBUMS_KEY, albums);
    }
  }

  // --- Orders ---
  createOrder(userId: string, items: any[], total: number): Order {
    const orders = this.get<Order>(INITIAL_ORDERS_KEY);
    const newOrder: Order = {
      id: uuid(),
      userId,
      items,
      total,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    orders.push(newOrder);
    this.set(INITIAL_ORDERS_KEY, orders);
    return newOrder;
  }

  getOrders(): Order[] {
    return this.get<Order>(INITIAL_ORDERS_KEY);
  }

  markOrderPaid(orderId: string) {
    const orders = this.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.status = 'PAID';
      this.set(INITIAL_ORDERS_KEY, orders);
    }
  }
}

export const db = new MockDB();