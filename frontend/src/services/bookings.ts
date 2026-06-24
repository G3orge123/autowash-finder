import { apiClient } from './api';
import { Booking, CreateBookingRequest, OwnerBooking, UserStats } from '../types';

export const bookingsService = {
  getUserBookings: async (): Promise<Booking[]> => {
    return apiClient.get<Booking[]>('/bookings/user');
  },

  getUserStats: async (): Promise<UserStats> => {
    return apiClient.get<UserStats>('/bookings/stats');
  },

  createBooking: async (data: CreateBookingRequest): Promise<Booking> => {
    return apiClient.post<Booking>('/bookings', data);
  },

  getOwnerBookings: async (): Promise<OwnerBooking[]> => {
    return apiClient.get<OwnerBooking[]>('/bookings/owner');
  },
};

export default bookingsService;
