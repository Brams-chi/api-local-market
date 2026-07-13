import { UserRole, OrderStatus, ReviewTargetType, NotificationType } from '../enums';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Schedule {
  [day: string]: {   // 'monday' | 'tuesday' | ...
    open:  string;   // '09:00'
    close: string;   // '18:00'
    closed: boolean;
  };
}

export interface ContactInfo {
  phone?:     string;
  whatsapp?:  string;
  instagram?: string;
  website?:   string;
}

// ---------- USER ----------
export interface IUser {
  id:           string;
  email:        string;
  role:         UserRole;
  fullName:     string;
  rut:          string;
  birthDate:    string;
  phone?:       string;
  address?:     string;
  avatarUrl?:   string;
  location?:    GeoPoint;
  createdAt:    string;
}

// Agregar campos a IBusiness
export interface IBusiness {
  id:             string;
  ownerId:        string;
  name:           string;
  businessRut:    string;
  category:       string;
  description:    string;
  history?:       string;
  location:       GeoPoint;
  schedule:       Schedule;
  contactInfo:    ContactInfo;
  ordersEnabled:  boolean;
  isVerified:     boolean;
  avgRating?:     number;
  totalReviews?:  number;
  createdAt:      string;
}

// ---------- PRODUCT ----------
export interface IProduct {
  id:          string;
  businessId:  string;
  name:        string;
  description: string;
  price:       number;
  stock:       number;
  imageUrl?:   string;
  isActive:    boolean;
}

// ---------- ORDER ----------
export interface IOrderItem {
  id:         string;
  orderId:    string;
  productId:  string;
  productName: string;  // snapshot al momento del pedido
  quantity:   number;
  unitPrice:  number;
}

export interface IOrder {
  id:          string;
  buyerId:     string;
  buyerName:   string;
  businessId:  string;
  status:      OrderStatus;
  items:       IOrderItem[];
  total:       number;
  pickupTime:  string; // ISO 8601
  createdAt:   string;
}

// ---------- REVIEW ----------
export interface IReview {
  id:           string;
  reviewerId:   string;
  reviewerName: string;
  targetId:     string;
  targetType:   ReviewTargetType;
  rating:       number; // 1-5
  comment?:     string;
  createdAt:    string;
}

// ---------- NOTIFICATION ----------
export interface INotification {
  id:        string;
  userId:    string;
  type:      NotificationType;
  payload:   Record<string, unknown>;
  read:      boolean;
  createdAt: string;
}