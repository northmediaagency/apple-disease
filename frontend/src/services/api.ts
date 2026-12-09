import axios from 'axios';
import { HealthResponse, PredictionResponse, ClassesResponse, ModelInfoResponse, DiseaseInfo } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const apiService = {
  async getHealth(): Promise<HealthResponse> {
    const response = await apiClient.get<HealthResponse>('/health');
    return response.data;
  },

  async getClasses(): Promise<ClassesResponse> {
    const response = await apiClient.get<ClassesResponse>('/classes');
    return response.data;
  },

  async getModelInfo(): Promise<ModelInfoResponse> {
    const response = await apiClient.get<ModelInfoResponse>('/model-info');
    return response.data;
  },

  async getDiseaseInfo(className: string): Promise<DiseaseInfo> {
    const response = await apiClient.get<DiseaseInfo>(`/disease/${encodeURIComponent(className)}`);
    return response.data;
  },

  async predictImage(file: File): Promise<PredictionResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<PredictionResponse>('/predict', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
