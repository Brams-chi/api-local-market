import { IUser, IBusiness, IProduct, IOrder, IReview, INotification } from './entities';

// Wrapper genérico de respuesta paginada
export interface PaginatedResponse<T> {
  data:  T[];
  total: number;
  page:  number;
  limit: number;
}

// Wrapper genérico de respuesta simple
export interface ApiResponse<T> {
  success: boolean;
  data:    T;
  message?: string;
}

// Auth
export interface AuthResponse {
  accessToken:  string;
  refreshToken: string;
  user:         Omit<IUser, 'passwordHash'>;
  expiresIn:    number; // segundos
}

// Business con distancia (para búsqueda geolocalizada)
export interface BusinessWithDistance extends IBusiness {
  distanceKm: number;
}

export type BusinessListResponse  = PaginatedResponse<BusinessWithDistance>;
export type BusinessDetailResponse = ApiResponse<IBusiness & { products: IProduct[] }>;
export type OrderListResponse      = PaginatedResponse<IOrder>;
export type NotificationListResponse = PaginatedResponse<INotification>;