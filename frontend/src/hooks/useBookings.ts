import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingsService } from '../services/bookings';
import { CreateBookingRequest } from '../types';

const KEY = ['bookings'];

export const useUserBookings = () =>
  useQuery({
    queryKey: [...KEY, 'user'],
    queryFn: () => bookingsService.getUserBookings(),
    staleTime: 1000 * 30,
  });

export const useUserStats = () =>
  useQuery({
    queryKey: [...KEY, 'stats'],
    queryFn: () => bookingsService.getUserStats(),
    staleTime: 1000 * 60,
  });

export const useCreateBooking = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBookingRequest) => bookingsService.createBooking(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
    },
  });
};

export const useOwnerBookings = () =>
  useQuery({
    queryKey: [...KEY, 'owner'],
    queryFn: () => bookingsService.getOwnerBookings(),
    staleTime: 1000 * 30,
  });

export default useUserBookings;
