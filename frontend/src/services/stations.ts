import { apiClient } from './api';
import {
  WashStation, Service, CreateStationRequest, CreateServiceRequest, TimeSlot,
  Promotion, CreatePromotionRequest, ServiceUpdateRequest
} from '../types';

export const stationsService = {
  getStations: async (search?: string): Promise<WashStation[]> => {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    return apiClient.get<WashStation[]>(`/stations${params}`);
  },

  getMyStations: async (): Promise<WashStation[]> => {
    return apiClient.get<WashStation[]>('/stations/mine');
  },

  getStation: async (stationId: number): Promise<WashStation> => {
    return apiClient.get<WashStation>(`/stations/${stationId}`);
  },

  getStationServices: async (stationId: number): Promise<Service[]> => {
    return apiClient.get<Service[]>(`/stations/${stationId}/services`);
  },

  createStation: async (data: CreateStationRequest): Promise<WashStation> => {
    return apiClient.post<WashStation>('/stations', data);
  },

  addService: async (stationId: number, data: CreateServiceRequest): Promise<Service> => {
    return apiClient.post<Service>(`/stations/${stationId}/services`, data);
  },

  getAvailableSlots: async (stationId: number, date: string, serviceId: number): Promise<TimeSlot[]> => {
    return apiClient.get<TimeSlot[]>(
      `/stations/${stationId}/slots?date=${date}&serviceId=${serviceId}`
    );
  },

  updateService: async (stationId: number, serviceId: number, data: ServiceUpdateRequest): Promise<Service> => {
    return apiClient.put<Service>(`/stations/${stationId}/services/${serviceId}`, data);
  },

  getPromotions: async (stationId: number): Promise<Promotion[]> => {
    return apiClient.get<Promotion[]>(`/stations/${stationId}/promotions`);
  },

  addPromotion: async (stationId: number, data: CreatePromotionRequest): Promise<Promotion> => {
    return apiClient.post<Promotion>(`/stations/${stationId}/promotions`, data);
  },

  deletePromotion: async (stationId: number, promoId: number): Promise<void> => {
    return apiClient.delete(`/stations/${stationId}/promotions/${promoId}`);
  },
};

export default stationsService;
