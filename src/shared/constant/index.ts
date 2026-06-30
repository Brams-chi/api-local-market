export const APP_CONSTANTS = {
  DEFAULT_SEARCH_RADIUS_KM:  5,
  MAX_SEARCH_RADIUS_KM:      50,
  DEFAULT_PAGE_SIZE:         20,
  MAX_PAGE_SIZE:             50,
  ACCESS_TOKEN_TTL_SECONDS:  900,
  REFRESH_TOKEN_TTL_SECONDS: 604800,
  BCRYPT_ROUNDS:             12,
  MAX_ITEMS_PER_ORDER:       20,
  ORDER_CANCELLATION_WINDOW_MINUTES: 5,
  MIN_RATING: 1,
  MAX_RATING: 5,
  LOW_STOCK_ALERT_THRESHOLD: 5,
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN:  '@lm:access_token',
  REFRESH_TOKEN: '@lm:refresh_token',
  USER_PROFILE:  '@lm:user_profile',
  PERMISSIONS:   '@lm:permissions',
} as const;