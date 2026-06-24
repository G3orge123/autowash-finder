import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { stationsService } from '../services/stations';
import { CreatePromotionRequest, CreateServiceRequest, CreateStationRequest, ServiceUpdateRequest } from '../types';

const KEY = ['stations'];

export const useStations = (search?: string) =>
  useQuery({
    queryKey: [...KEY, 'all', search],
    queryFn: () => stationsService.getStations(search),
    staleTime: 1000 * 60 * 2,
  });

export const useMyStations = () =>
  useQuery({
    queryKey: [...KEY, 'mine'],
    queryFn: () => stationsService.getMyStations(),
    staleTime: 1000 * 60,
  });

export const useCreateStation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateStationRequest) => stationsService.createStation(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
};

export const useAddService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ stationId, data }: { stationId: number; data: CreateServiceRequest }) =>
      stationsService.addService(stationId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
};

export const useUpdateService = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ stationId, serviceId, data }: { stationId: number; serviceId: number; data: ServiceUpdateRequest }) =>
      stationsService.updateService(stationId, serviceId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
};

export const useStationPromotions = (stationId: number | undefined) =>
  useQuery({
    queryKey: [...KEY, 'promotions', stationId],
    queryFn: () => stationsService.getPromotions(stationId!),
    enabled: !!stationId,
  });

export const useAddPromotion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ stationId, data }: { stationId: number; data: CreatePromotionRequest }) =>
      stationsService.addPromotion(stationId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
};

export const useDeletePromotion = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ stationId, promoId }: { stationId: number; promoId: number }) =>
      stationsService.deletePromotion(stationId, promoId),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
};

export const useAvailableSlots = (
  stationId: number | undefined,
  date: string | undefined,
  serviceId: number | undefined
) =>
  useQuery({
    queryKey: ['slots', stationId, date, serviceId],
    queryFn: () => stationsService.getAvailableSlots(stationId!, date!, serviceId!),
    enabled: !!stationId && !!date && !!serviceId,
    staleTime: 1000 * 30,
  });

export default useStations;
