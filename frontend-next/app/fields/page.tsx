'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, MapPin, Trash2, Edit } from 'lucide-react';

interface Field {
  id: number;
  name: string;
  size_ha: number;
  created_at: string;
  district_name: string | null;
  soil_zone_name: string | null;
  center: [number, number] | null;
}

export default function FieldsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [fields, setFields] = useState<Field[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadFields();
    }
  }, [user]);

  const loadFields = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch('http://localhost:8000/api/fields/', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Extract features from GeoJSON response
        const fieldsList = data.features?.map((f: any) => ({
          id: f.id,
          ...f.properties
        })) || [];
        setFields(fieldsList);
      }
    } catch (error) {
      console.error('Error loading fields:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteField = async (fieldId: number) => {
    if (!confirm('Are you sure you want to delete this field?')) return;

    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      const response = await fetch(`http://localhost:8000/api/fields/${fieldId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setFields(fields.filter(f => f.id !== fieldId));
      } else {
        alert('Failed to delete field');
      }
    } catch (error) {
      console.error('Error deleting field:', error);
      alert('Failed to delete field');
    }
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Fields</h1>
            <p className="text-gray-600">Manage your field boundaries and crop data</p>
          </div>
          <Button
            onClick={() => router.push('/map')}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Field
          </Button>
        </div>

        {fields.length === 0 ? (
          <Card className="text-center py-12">
            <CardHeader>
              <CardTitle>No fields yet</CardTitle>
              <CardDescription>
                Start by drawing your first field boundary on the map
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => router.push('/map')}
                className="bg-green-600 hover:bg-green-700"
              >
                <MapPin className="h-4 w-4 mr-2" />
                Go to Map
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {fields.map((field) => (
              <Card key={field.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl">{field.name}</CardTitle>
                      <CardDescription>
                        Added {new Date(field.created_at).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteField(field.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Size:</span>
                      <span className="font-medium">
                        {field.size_ha?.toFixed(2) || 'N/A'} ha
                      </span>
                    </div>
                    {field.district_name && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">District:</span>
                        <span className="font-medium">{field.district_name}</span>
                      </div>
                    )}
                    {field.soil_zone_name && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Soil Zone:</span>
                        <span className="font-medium">{field.soil_zone_name}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => router.push(`/fields/${field.id}`)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit & History
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (field.center) {
                          router.push(`/map?center=${field.center[0]},${field.center[1]}&zoom=14`);
                        } else {
                          router.push('/map');
                        }
                      }}
                    >
                      <MapPin className="h-4 w-4 mr-2" />
                      Map
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
