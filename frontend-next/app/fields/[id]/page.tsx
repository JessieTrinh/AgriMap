'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Calendar, Trash2 } from 'lucide-react';
import CropHistoryInput, { CropEntry } from '@/components/CropHistoryInput';

interface Field {
  id: number;
  name: string;
  size_ha: number;
  created_at: string;
  center: [number, number] | null;
  crop_history: CropHistory[];
  latest_crop: {
    crop_type: string;
    crop_type_display: string;
    year: number;
  } | null;
}

interface CropHistory {
  id: number;
  crop_type: string;
  crop_type_display: string;
  year: number;
  planting_date: string | null;
  harvest_date: string | null;
  yield_amount: number | null;
  notes: string;
}

export default function FieldDetailPage() {
  const { id } = useParams();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [field, setField] = useState<Field | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [fieldName, setFieldName] = useState('');
  const [newCrops, setNewCrops] = useState<CropEntry[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user && id) {
      loadField();
    }
  }, [user, id]);

  const loadField = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch(`http://localhost:8000/api/fields/${id}/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setField(data.properties);
        setFieldName(data.properties.name);
      } else {
        alert('Field not found');
        router.push('/fields');
      }
    } catch (error) {
      console.error('Error loading field:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveChanges = async () => {
    if (!fieldName.trim()) {
      alert('Field name is required');
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      // Update field name
      const fieldResponse = await fetch(`http://localhost:8000/api/fields/${id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: fieldName })
      });

      if (!fieldResponse.ok) {
        throw new Error('Failed to update field');
      }

      // Add new crop history entries
      const validCrops = newCrops.filter(c => c.crop_type && c.year);
      for (const crop of validCrops) {
        const cropResponse = await fetch(`http://localhost:8000/api/fields/${id}/add-crop/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            ...crop,
            field: id
          })
        });

        if (!cropResponse.ok) {
          console.error('Failed to save crop history entry');
        }
      }

      alert('Changes saved successfully!');
      setNewCrops([]);
      loadField();
    } catch (error) {
      console.error('Error saving changes:', error);
      alert('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const deleteCropHistory = async (cropId: number) => {
    if (!confirm('Are you sure you want to delete this crop history entry?')) return;

    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch(`http://localhost:8000/api/fields/crop-history/${cropId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        loadField();
      } else {
        alert('Failed to delete crop history');
      }
    } catch (error) {
      console.error('Error deleting crop history:', error);
      alert('Failed to delete crop history');
    }
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!field) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => router.push('/fields')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Fields
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Field Info */}
          <Card>
            <CardHeader>
              <CardTitle>Field Information</CardTitle>
              <CardDescription>Basic details about your field</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="fieldName" className="text-sm font-medium text-gray-700">Field Name</Label>
                <Input
                  id="fieldName"
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  className="text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-sm font-medium text-gray-700">Size</Label>
                  <p className="font-medium text-white">{field.size_ha?.toFixed(2) || 'N/A'} ha</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-700">Created</Label>
                  <p className="font-medium text-white">
                    {new Date(field.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {field.latest_crop && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-xs text-green-700 font-medium mb-1">Latest Crop</p>
                  <p className="text-sm font-semibold text-green-900">
                    {field.latest_crop.crop_type_display} ({field.latest_crop.year})
                  </p>
                </div>
              )}

              <Button
                onClick={saveChanges}
                disabled={isSaving}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardContent>
          </Card>

          {/* Crop History */}
          <Card>
            <CardHeader>
              <CardTitle>Crop History</CardTitle>
              <CardDescription>Track crops planted in this field</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Existing crop history */}
              {field.crop_history && field.crop_history.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm text-gray-700">Previous Crops</h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {field.crop_history.map((crop) => (
                      <div
                        key={crop.id}
                        className="border rounded-lg p-3 bg-gray-50 flex justify-between items-start"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Calendar className="h-3 w-3 text-gray-500" />
                            <span className="font-semibold text-sm text-gray-500">
                              {crop.crop_type_display}
                            </span>
                            <span className="text-xs text-gray-500">({crop.year})</span>
                          </div>
                          {crop.planting_date && (
                            <p className="text-xs text-gray-600">
                              Planted: {new Date(crop.planting_date).toLocaleDateString()}
                            </p>
                          )}
                          {crop.harvest_date && (
                            <p className="text-xs text-gray-600">
                              Harvested: {new Date(crop.harvest_date).toLocaleDateString()}
                            </p>
                          )}
                          {crop.yield_amount && (
                            <p className="text-xs text-gray-600">
                              Yield: {crop.yield_amount} bu/ac
                            </p>
                          )}
                          {crop.notes && (
                            <p className="text-xs text-gray-500 mt-1 italic">{crop.notes}</p>
                          )}
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteCropHistory(crop.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add new crop history */}
              <div className="border-t pt-4">
                <h4 className="font-medium text-sm text-gray-700 mb-3">Add New Crops</h4>
                <CropHistoryInput
                  crops={newCrops}
                  onChange={setNewCrops}
                  isNewField={false}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
