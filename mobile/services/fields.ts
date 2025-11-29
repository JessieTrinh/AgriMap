import axios from 'axios';
import { authService } from './auth';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://10.0.2.2:8000';

export interface CropEntry {
  id?: number;
  crop_type: string;
  year: number;
  planting_date?: string;
  harvest_date?: string;
  yield_amount?: number;
  notes?: string;
}

export interface Field {
  id: number;
  name: string;
  size_ha: number;
  created_at: string;
  center: [number, number] | null;
  crop_history?: CropEntry[];
  latest_crop?: {
    crop_type: string;
    crop_type_display: string;
    year: number;
  } | null;
}

export const fieldService = {
  async getFields(): Promise<Field[]> {
    try {
      const token = await authService.getAccessToken();
      const response = await axios.get(`${API_URL}/api/fields/`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Extract features from GeoJSON response
      return response.data.features?.map((f: any) => ({
        id: f.id,
        ...f.properties,
        geometry: f.geometry
      })) || [];
    } catch (error) {
      console.error('Error fetching fields:', error);
      return [];
    }
  },

  async getField(id: number): Promise<Field | null> {
    try {
      const token = await authService.getAccessToken();
      const response = await axios.get(`${API_URL}/api/fields/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      return {
        id: response.data.id,
        ...response.data.properties,
        geometry: response.data.geometry
      };
    } catch (error) {
      console.error('Error fetching field:', error);
      return null;
    }
  },

  async createField(name: string, polygon: any): Promise<Field | null> {
    try {
      const token = await authService.getAccessToken();
      const response = await axios.post(
        `${API_URL}/api/fields/`,
        { name, polygon },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      return {
        id: response.data.id,
        ...response.data.properties
      };
    } catch (error) {
      console.error('Error creating field:', error);
      return null;
    }
  },

  async deleteField(id: number): Promise<boolean> {
    try {
      const token = await authService.getAccessToken();
      await axios.delete(`${API_URL}/api/fields/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return true;
    } catch (error) {
      console.error('Error deleting field:', error);
      return false;
    }
  },

  async addCropHistory(fieldId: number, crop: CropEntry): Promise<boolean> {
    try {
      const token = await authService.getAccessToken();
      await axios.post(
        `${API_URL}/api/fields/${fieldId}/add-crop/`,
        { ...crop, field: fieldId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return true;
    } catch (error) {
      console.error('Error adding crop history:', error);
      return false;
    }
  },

  async deleteCropHistory(cropId: number): Promise<boolean> {
    try {
      const token = await authService.getAccessToken();
      await axios.delete(`${API_URL}/api/fields/crop-history/${cropId}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return true;
    } catch (error) {
      console.error('Error deleting crop history:', error);
      return false;
    }
  }
};
