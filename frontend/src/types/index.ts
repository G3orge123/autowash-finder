// Role types
export type Role = 'USER' | 'OWNER' | 'ADMIN';

// User & Profile
export interface UserProfile {
  id: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  createdAt?: string;
}

export interface User {
  id: string;
  email: string;
  roles: Role[];
  profile: UserProfile;
  createdAt: string;
  updatedAt?: string;
}

// Authentication
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: Role;
}

export interface AuthResponse {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  email?: string;
  roles?: string[];
  user?: User;
  error?: string;
}

export interface BackendRegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: Role;
  cars?: Array<{
    licensePlate: string;
    carType: string;
  }>;
}

// Service
export interface Service {
  id: number;
  stationId: number;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
}

// Station
export interface WashStation {
  id: number;
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  services: Service[];
  activePromotions?: Promotion[];
}

export interface CreateStationRequest {
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
}

export interface CreateServiceRequest {
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
}

// Booking
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface Booking {
  id: number;
  stationId: number;
  stationName: string;
  stationAddress?: string;
  serviceId: number;
  serviceName: string;
  price: number;
  durationMinutes: number;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  createdAt?: string;
}

export interface CreateBookingRequest {
  serviceId: number;
  startTime: string; // ISO LocalDateTime
}

// User statistics
export interface UserStats {
  totalSpent: number;
  totalBookings: number;
  spentThisMonth: number;
  bookingsThisMonth: number;
  spentThisWeek: number;
  bookingsThisWeek: number;
  averagePerBooking: number;
  spentByMonth: Record<string, number>;
  bookingsByStatus: Record<string, number>;
}

// Time slot availability
export interface TimeSlot {
  time: string;
  available: boolean;
}

// Promotion
export interface Promotion {
  id: number;
  stationId: number;
  title: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface CreatePromotionRequest {
  title: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
}

// Owner booking (extends Booking with customer info)
export interface OwnerBooking extends Booking {
  customerName?: string;
  customerEmail?: string;
}

// User profile
export interface UserProfileData {
  email: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  roles: string[];
}

export interface UserProfileUpdateRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
}

// Service update
export interface ServiceUpdateRequest {
  name?: string;
  description?: string;
  price?: number;
  durationMinutes?: number;
}

// Filters
export interface StationFilters {
  search?: string;
  page?: number;
  pageSize?: number;
  city?: string;
  rating?: number;
}

export interface BookingFilters {
  page?: number;
  pageSize?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
}

// Generic paginated response (kept for compatibility)
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// API Error
export interface ApiError {
  code: string;
  message: string;
  statusCode?: number;
}

export interface ApiResponse<T> {
  data: T;
  error?: ApiError;
}
