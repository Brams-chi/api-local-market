export enum UserRole {
  BUYER    = 'BUYER',
  BUSINESS = 'BUSINESS',
}

export enum OrderStatus {
  PENDING   = 'PENDING',
  ACCEPTED  = 'ACCEPTED',
  REJECTED  = 'REJECTED',
  READY     = 'READY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export enum ReviewTargetType {
  BUSINESS = 'BUSINESS',
  BUYER    = 'BUYER',
}

export enum NotificationType {
  NEW_ORDER       = 'NEW_ORDER',
  ORDER_ACCEPTED  = 'ORDER_ACCEPTED',
  ORDER_REJECTED  = 'ORDER_REJECTED',
  ORDER_READY     = 'ORDER_READY',
  ORDER_DELIVERED = 'ORDER_DELIVERED',
  NEW_REVIEW      = 'NEW_REVIEW',
}