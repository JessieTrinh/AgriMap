import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fieldService, Field } from '../services/fields';

export default function FieldsScreen({ navigation }: any) {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadFields();
  }, []);

  const loadFields = async () => {
    setLoading(true);
    const data = await fieldService.getFields();
    setFields(data);
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFields();
    setRefreshing(false);
  };

  const handleDelete = (id: number, name: string) => {
    Alert.alert(
      'Delete Field',
      `Are you sure you want to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await fieldService.deleteField(id);
            if (success) {
              setFields(fields.filter(f => f.id !== id));
            } else {
              Alert.alert('Error', 'Failed to delete field');
            }
          },
        },
      ]
    );
  };

  const renderField = ({ item }: { item: Field }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.fieldName}>{item.name}</Text>
        {item.latest_crop && (
          <View style={styles.cropBadge}>
            <Text style={styles.cropBadgeText}>
              {item.latest_crop.crop_type_display}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.fieldInfo}>
          📏 {item.size_ha.toFixed(2)} ha
        </Text>
        {item.latest_crop && (
          <Text style={styles.fieldInfo}>
            🌾 {item.latest_crop.year}
          </Text>
        )}
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            // TODO: Navigate to field detail
            Alert.alert('Coming Soon', 'Field detail screen');
          }}
        >
          <Ionicons name="create-outline" size={20} color="#16a34a" />
          <Text style={styles.actionButtonText}>Edit & History</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            if (item.center) {
              navigation.navigate('Map', {
                fieldId: item.id,
                center: item.center,
              });
            } else {
              Alert.alert('Error', 'Field location not available');
            }
          }}
        >
          <Ionicons name="map-outline" size={20} color="#16a34a" />
          <Text style={styles.actionButtonText}>Map</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id, item.name)}
        >
          <Ionicons name="trash-outline" size={20} color="#dc2626" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <Text>Loading fields...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={fields}
        renderItem={renderField}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text style={styles.emptyText}>No fields yet</Text>
            <Text style={styles.emptySubtext}>
              Draw your first field on the map
            </Text>
          </View>
        }
      />
    </View>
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
    padding: 24,
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fieldName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  cropBadge: {
    backgroundColor: '#16a34a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  cropBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  cardBody: {
    marginBottom: 12,
  },
  fieldInfo: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#f0fdf4',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#16a34a',
  },
  actionButtonText: {
    color: '#16a34a',
    fontSize: 14,
    fontWeight: '500',
  },
  deleteButton: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef2f2',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dc2626',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
});
