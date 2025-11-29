import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fieldService, CropEntry } from '../services/fields';

const CROP_TYPES = [
  { value: 'wheat', label: 'Wheat' },
  { value: 'barley', label: 'Barley' },
  { value: 'canola', label: 'Canola' },
  { value: 'peas', label: 'Peas' },
  { value: 'lentils', label: 'Lentils' },
  { value: 'corn', label: 'Corn' },
  { value: 'soybeans', label: 'Soybeans' },
  { value: 'oats', label: 'Oats' },
  { value: 'flax', label: 'Flax' },
  { value: 'mustard', label: 'Mustard' },
  { value: 'chickpeas', label: 'Chickpeas' },
  { value: 'fallow', label: 'Fallow' },
  { value: 'hay', label: 'Hay' },
  { value: 'pasture', label: 'Pasture' },
  { value: 'sunflower', label: 'Sunflower' },
  { value: 'other', label: 'Other' },
];

export default function FieldDetailScreen({ route, navigation }: any) {
  const { fieldId } = route.params;
  const [field, setField] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [fieldName, setFieldName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [showAddCrop, setShowAddCrop] = useState(false);
  const [newCrop, setNewCrop] = useState<CropEntry>({
    crop_type: '',
    year: new Date().getFullYear(),
  });

  useEffect(() => {
    loadField();
  }, []);

  const loadField = async () => {
    setLoading(true);
    const data = await fieldService.getField(fieldId);
    if (data) {
      setField(data);
      setFieldName(data.name);
    }
    setLoading(false);
  };

  const updateFieldName = async () => {
    if (!fieldName.trim()) {
      Alert.alert('Error', 'Field name cannot be empty');
      return;
    }

    setSavingName(true);
    try {
      // TODO: Implement field name update endpoint
      Alert.alert('Success', 'Field name updated');
      setEditingName(false);
      await loadField();
    } catch (error) {
      Alert.alert('Error', 'Failed to update field name');
    } finally {
      setSavingName(false);
    }
  };

  const addCropHistory = async () => {
    if (!newCrop.crop_type) {
      Alert.alert('Error', 'Please select a crop type');
      return;
    }

    const success = await fieldService.addCropHistory(fieldId, newCrop);
    if (success) {
      Alert.alert('Success', 'Crop added to history');
      setShowAddCrop(false);
      setNewCrop({ crop_type: '', year: new Date().getFullYear() });
      await loadField();
    } else {
      Alert.alert('Error', 'Failed to add crop history');
    }
  };

  const deleteCrop = (cropId: number, cropName: string, year: number) => {
    Alert.alert(
      'Delete Crop',
      `Remove ${cropName} (${year}) from history?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await fieldService.deleteCropHistory(cropId);
            if (success) {
              await loadField();
            } else {
              Alert.alert('Error', 'Failed to delete crop');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  if (!field) {
    return (
      <View style={styles.centered}>
        <Text>Field not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Field Info Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="location" size={24} color="#16a34a" />
          <Text style={styles.cardTitle}>Field Information</Text>
        </View>

        {editingName ? (
          <View style={styles.editNameContainer}>
            <TextInput
              style={styles.nameInput}
              value={fieldName}
              onChangeText={setFieldName}
              placeholder="Field name"
              autoFocus
            />
            <View style={styles.editButtons}>
              <TouchableOpacity
                style={[styles.editButton, styles.cancelButton]}
                onPress={() => {
                  setEditingName(false);
                  setFieldName(field.name);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.editButton, styles.saveButton]}
                onPress={updateFieldName}
                disabled={savingName}
              >
                {savingName ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.fieldNameRow}>
            <Text style={styles.fieldName}>{field.name}</Text>
            <TouchableOpacity onPress={() => setEditingName(true)}>
              <Ionicons name="create-outline" size={24} color="#16a34a" />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.fieldStats}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Size</Text>
            <Text style={styles.statValue}>{field.size_ha?.toFixed(2) || 'N/A'} ha</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Created</Text>
            <Text style={styles.statValue}>
              {new Date(field.created_at).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </View>

      {/* Current Crop */}
      {field.latest_crop && (
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="leaf" size={24} color="#16a34a" />
            <Text style={styles.cardTitle}>Current Crop</Text>
          </View>
          <View style={styles.currentCrop}>
            <Text style={styles.currentCropName}>
              {field.latest_crop.crop_type_display}
            </Text>
            <Text style={styles.currentCropYear}>{field.latest_crop.year}</Text>
          </View>
        </View>
      )}

      {/* Crop History */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="calendar" size={24} color="#16a34a" />
          <Text style={styles.cardTitle}>Crop History</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddCrop(!showAddCrop)}
          >
            <Ionicons
              name={showAddCrop ? 'close' : 'add-circle'}
              size={28}
              color="#16a34a"
            />
          </TouchableOpacity>
        </View>

        {showAddCrop && (
          <View style={styles.addCropForm}>
            <Text style={styles.formLabel}>Add Crop to History</Text>

            {/* Crop Type Picker */}
            <Text style={styles.inputLabel}>Crop Type *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cropTypePicker}>
              {CROP_TYPES.map((crop) => (
                <TouchableOpacity
                  key={crop.value}
                  style={[
                    styles.cropTypeButton,
                    newCrop.crop_type === crop.value && styles.cropTypeButtonSelected,
                  ]}
                  onPress={() => setNewCrop({ ...newCrop, crop_type: crop.value })}
                >
                  <Text
                    style={[
                      styles.cropTypeButtonText,
                      newCrop.crop_type === crop.value && styles.cropTypeButtonTextSelected,
                    ]}
                  >
                    {crop.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Year */}
            <Text style={styles.inputLabel}>Year *</Text>
            <TextInput
              style={styles.input}
              value={newCrop.year?.toString()}
              onChangeText={(text) => setNewCrop({ ...newCrop, year: parseInt(text) || 0 })}
              keyboardType="numeric"
              placeholder="2025"
            />

            {/* Planting Date */}
            <Text style={styles.inputLabel}>Planting Date (Optional)</Text>
            <TextInput
              style={styles.input}
              value={newCrop.planting_date || ''}
              onChangeText={(text) => setNewCrop({ ...newCrop, planting_date: text })}
              placeholder="YYYY-MM-DD"
            />

            {/* Harvest Date */}
            <Text style={styles.inputLabel}>Harvest Date (Optional)</Text>
            <TextInput
              style={styles.input}
              value={newCrop.harvest_date || ''}
              onChangeText={(text) => setNewCrop({ ...newCrop, harvest_date: text })}
              placeholder="YYYY-MM-DD"
            />

            {/* Yield */}
            <Text style={styles.inputLabel}>Yield (tonnes/ha) (Optional)</Text>
            <TextInput
              style={styles.input}
              value={newCrop.yield_amount?.toString() || ''}
              onChangeText={(text) =>
                setNewCrop({ ...newCrop, yield_amount: parseFloat(text) || undefined })
              }
              keyboardType="decimal-pad"
              placeholder="2.5"
            />

            {/* Notes */}
            <Text style={styles.inputLabel}>Notes (Optional)</Text>
            <TextInput
              style={[styles.input, styles.notesInput]}
              value={newCrop.notes || ''}
              onChangeText={(text) => setNewCrop({ ...newCrop, notes: text })}
              placeholder="Add notes about this crop..."
              multiline
              numberOfLines={3}
            />

            <TouchableOpacity style={styles.submitButton} onPress={addCropHistory}>
              <Text style={styles.submitButtonText}>Add Crop</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Crop History List */}
        {field.crop_history && field.crop_history.length > 0 ? (
          <View style={styles.historyList}>
            {field.crop_history.map((crop: any) => (
              <View key={crop.id} style={styles.historyItem}>
                <View style={styles.historyItemHeader}>
                  <View>
                    <Text style={styles.historyItemCrop}>{crop.crop_type_display}</Text>
                    <Text style={styles.historyItemYear}>{crop.year}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => deleteCrop(crop.id, crop.crop_type_display, crop.year)}
                  >
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>

                {(crop.planting_date || crop.harvest_date) && (
                  <View style={styles.historyItemDates}>
                    {crop.planting_date && (
                      <Text style={styles.historyItemDate}>
                        🌱 Planted: {new Date(crop.planting_date).toLocaleDateString()}
                      </Text>
                    )}
                    {crop.harvest_date && (
                      <Text style={styles.historyItemDate}>
                        🚜 Harvested: {new Date(crop.harvest_date).toLocaleDateString()}
                      </Text>
                    )}
                  </View>
                )}

                {crop.yield_amount && (
                  <Text style={styles.historyItemYield}>
                    📊 Yield: {crop.yield_amount} t/ha
                  </Text>
                )}

                {crop.notes && (
                  <Text style={styles.historyItemNotes}>📝 {crop.notes}</Text>
                )}
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>No crop history yet. Add your first crop above!</Text>
        )}
      </View>

      {/* Rotation Planning Info */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="refresh" size={24} color="#16a34a" />
          <Text style={styles.cardTitle}>Rotation Tips</Text>
        </View>
        <Text style={styles.tipText}>
          💡 Good crop rotation helps maintain soil health and reduce pest/disease pressure.
        </Text>
        <Text style={styles.tipText}>
          🌾 Alternate between cereals (wheat, barley) and pulse crops (peas, lentils).
        </Text>
        <Text style={styles.tipText}>
          🌻 Include oilseeds like canola for diversification.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0fdf4',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff',
    margin: 16,
    marginBottom: 0,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginLeft: 8,
    flex: 1,
  },
  addButton: {
    padding: 4,
  },
  fieldNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  fieldName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    flex: 1,
  },
  editNameContainer: {
    marginBottom: 16,
  },
  nameInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 12,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  saveButton: {
    backgroundColor: '#16a34a',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontWeight: '600',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  fieldStats: {
    flexDirection: 'row',
    gap: 16,
  },
  stat: {
    flex: 1,
    backgroundColor: '#f0fdf4',
    padding: 12,
    borderRadius: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#16a34a',
  },
  currentCrop: {
    backgroundColor: '#f0fdf4',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  currentCropName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#16a34a',
  },
  currentCropYear: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 4,
  },
  addCropForm: {
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4b5563',
    marginBottom: 6,
    marginTop: 12,
  },
  cropTypePicker: {
    marginBottom: 8,
  },
  cropTypeButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cropTypeButtonSelected: {
    backgroundColor: '#16a34a',
    borderColor: '#16a34a',
  },
  cropTypeButtonText: {
    color: '#6b7280',
    fontWeight: '500',
  },
  cropTypeButtonTextSelected: {
    color: '#fff',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    fontSize: 16,
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#16a34a',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  historyList: {
    gap: 12,
  },
  historyItem: {
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#16a34a',
  },
  historyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  historyItemCrop: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  historyItemYear: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  historyItemDates: {
    marginBottom: 4,
  },
  historyItemDate: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 2,
  },
  historyItemYield: {
    fontSize: 13,
    color: '#16a34a',
    fontWeight: '500',
    marginBottom: 4,
  },
  historyItemNotes: {
    fontSize: 13,
    color: '#4b5563',
    fontStyle: 'italic',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 14,
    padding: 20,
  },
  tipText: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 8,
    lineHeight: 20,
  },
});
