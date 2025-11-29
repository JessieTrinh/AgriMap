import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  TouchableOpacity, 
  Alert,
  ActivityIndicator,
  Modal 
} from 'react-native';
import MapView, { PROVIDER_GOOGLE, Polygon, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { fieldService, Field } from '../services/fields';
import { useIsFocused } from '@react-navigation/native';

const MAPBOX_TOKEN = 'pk.eyJ1Ijoiam9obm55a2hhbmciLCJhIjoiY21paWh2bTR0MDZobTNkcHlmMzI4NjU1ZyJ9.UsYWGwipT_3A2-rDGhOx5w';

interface LatLng {
  latitude: number;
  longitude: number;
}

export default function MapScreen({ route }: any) {
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingPoints, setDrawingPoints] = useState<LatLng[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [fieldName, setFieldName] = useState('');
  const [savingField, setSavingField] = useState(false);
  const [region, setRegion] = useState<Region>({
    latitude: 52.1332,
    longitude: -106.6297,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });
  
  const mapRef = useRef<MapView>(null);
  const isFocused = useIsFocused();

  // Load fields and handle navigation params
  useEffect(() => {
    if (isFocused) {
      loadFields();
      
      // Check if navigating to specific field
      if (route?.params?.fieldId && route?.params?.center) {
        const [lng, lat] = route.params.center;
        const newRegion = {
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        setRegion(newRegion);
        setTimeout(() => {
          mapRef.current?.animateToRegion(newRegion, 1000);
        }, 100);
      }
    }
  }, [isFocused, route?.params]);

  // Get user location on mount
  useEffect(() => {
    if (!route?.params?.center) {
      getUserLocation();
    }
  }, []);

  const loadFields = async () => {
    const data = await fieldService.getFields();
    setFields(data);
  };

  const getUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Please enable location access to use this feature');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const newRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };

      setRegion(newRegion);
      mapRef.current?.animateToRegion(newRegion, 1000);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Failed to get your location');
    }
  };

  const searchPlace = async () => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const response = await axios.get(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchQuery)}.json`,
        {
          params: {
            access_token: MAPBOX_TOKEN,
            limit: 1,
            proximity: `${region.longitude},${region.latitude}`,
          }
        }
      );

      if (response.data.features && response.data.features.length > 0) {
        const [lng, lat] = response.data.features[0].center;
        const newRegion = {
          latitude: lat,
          longitude: lng,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        };

        setRegion(newRegion);
        mapRef.current?.animateToRegion(newRegion, 1000);
        setSearchQuery('');
      } else {
        Alert.alert('Not found', 'No results found for your search');
      }
    } catch (error) {
      console.error('Search error:', error);
      Alert.alert('Error', 'Failed to search location');
    } finally {
      setSearching(false);
    }
  };

  const handleMapPress = (event: any) => {
    if (!isDrawing) return;

    const { coordinate } = event.nativeEvent;
    setDrawingPoints([...drawingPoints, coordinate]);
  };

  const undoLastPoint = () => {
    if (drawingPoints.length > 0) {
      setDrawingPoints(drawingPoints.slice(0, -1));
    }
  };

  const cancelDrawing = () => {
    setDrawingPoints([]);
    setIsDrawing(false);
  };

  const completeDrawing = () => {
    if (drawingPoints.length < 3) {
      Alert.alert('Error', 'Please add at least 3 points to create a field');
      return;
    }
    setShowSaveModal(true);
  };

  const saveField = async () => {
    if (!fieldName.trim()) {
      Alert.alert('Error', 'Please enter a field name');
      return;
    }

    setSavingField(true);
    try {
      // Convert to GeoJSON polygon format
      const coordinates = [
        [...drawingPoints.map(p => [p.longitude, p.latitude]), 
         [drawingPoints[0].longitude, drawingPoints[0].latitude]] // Close the polygon
      ];

      const polygon = {
        type: 'Polygon',
        coordinates: coordinates
      };

      const result = await fieldService.createField(fieldName, polygon);
      
      if (result) {
        Alert.alert('Success', 'Field saved successfully');
        setDrawingPoints([]);
        setIsDrawing(false);
        setShowSaveModal(false);
        setFieldName('');
        await loadFields();
      } else {
        Alert.alert('Error', 'Failed to save field');
      }
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to save field');
    } finally {
      setSavingField(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search location..."
          placeholderTextColor="#9ca3af"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={searchPlace}
          returnKeyType="search"
        />
        {searching && <ActivityIndicator size="small" color="#16a34a" />}
        {searchQuery.length > 0 && !searching && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#6b7280" />
          </TouchableOpacity>
        )}
      </View>

      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        onRegionChangeComplete={setRegion}
        onPress={handleMapPress}
        showsUserLocation={true}
        showsMyLocationButton={false}
        mapType="hybrid"
      >
        {/* Saved Fields */}
        {fields.map((field: any) => {
          if (!field.geometry || !field.geometry.coordinates) return null;
          
          const coordinates = field.geometry.coordinates[0].map((coord: number[]) => ({
            latitude: coord[1],
            longitude: coord[0],
          }));

          return (
            <Polygon
              key={field.id}
              coordinates={coordinates}
              fillColor="rgba(22, 163, 74, 0.2)"
              strokeColor="#16a34a"
              strokeWidth={2}
            />
          );
        })}

        {/* Drawing Polygon */}
        {isDrawing && drawingPoints.length > 0 && (
          <Polygon
            coordinates={drawingPoints}
            fillColor="rgba(59, 130, 246, 0.2)"
            strokeColor="#3b82f6"
            strokeWidth={2}
          />
        )}
      </MapView>

      {/* My Location Button */}
      <TouchableOpacity 
        style={styles.myLocationButton}
        onPress={getUserLocation}
      >
        <Ionicons name="locate" size={24} color="#16a34a" />
      </TouchableOpacity>

      {/* Draw Field Button */}
      {!isDrawing ? (
        <View style={styles.controls}>
          <TouchableOpacity 
            style={styles.drawButton}
            onPress={() => setIsDrawing(true)}
          >
            <Ionicons name="create-outline" size={20} color="#fff" />
            <Text style={styles.buttonText}>Draw Field</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.drawingControls}>
          <View style={styles.drawingInfo}>
            <Text style={styles.drawingInfoText}>
              {drawingPoints.length} points • Tap map to add points
            </Text>
          </View>
          
          <View style={styles.drawingButtons}>
            <TouchableOpacity 
              style={[styles.controlButton, styles.undoButton]}
              onPress={undoLastPoint}
              disabled={drawingPoints.length === 0}
            >
              <Ionicons name="arrow-undo" size={20} color={drawingPoints.length > 0 ? "#fff" : "#999"} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.controlButton, styles.cancelButton]}
              onPress={cancelDrawing}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.controlButton, styles.saveButton]}
              onPress={completeDrawing}
              disabled={drawingPoints.length < 3}
            >
              <Text style={styles.saveButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Save Field Modal */}
      <Modal
        visible={showSaveModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSaveModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Save Field</Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder="Enter field name"
              value={fieldName}
              onChangeText={setFieldName}
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => {
                  setShowSaveModal(false);
                  setFieldName('');
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.modalButton, styles.modalSaveButton]}
                onPress={saveField}
                disabled={savingField}
              >
                {savingField ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.modalSaveText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    zIndex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
    padding: 8,
  },
  map: {
    flex: 1,
  },
  myLocationButton: {
    position: 'absolute',
    top: 120,
    right: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  controls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  drawButton: {
    backgroundColor: '#16a34a',
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  drawingControls: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
  },
  drawingInfo: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  drawingInfoText: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '500',
  },
  drawingButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  controlButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoButton: {
    flex: 0.3,
    backgroundColor: '#6b7280',
  },
  cancelButton: {
    flex: 0.35,
    backgroundColor: '#ef4444',
  },
  saveButton: {
    flex: 0.35,
    backgroundColor: '#16a34a',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelButton: {
    backgroundColor: '#f3f4f6',
  },
  modalSaveButton: {
    backgroundColor: '#16a34a',
  },
  modalCancelText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  modalSaveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
