
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';

const STORAGE_KEY = '@medicine_reminder_medicines';

export default function HomeScreen() {
  const router = useRouter();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load saved medicines whenever Home screen becomes active
  const loadMedicines = async () => {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEY);

      const records = storedData
        ? JSON.parse(storedData)
        : [];

      setMedicines(Array.isArray(records) ? records : []);
    } catch (error) {
      Alert.alert('Error', 'Medicines load nahi ho sakin.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadMedicines();
    }, [])
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <Text style={styles.heading}>Medicine Reminder</Text>

      <Text style={styles.welcome}>
        Welcome Back!
      </Text>

      <Text style={styles.subtitle}>
        Apni medicines aur daily schedule manage karein.
      </Text>

      {/* Progress */}
      <View style={styles.progressCard}>
        <Text style={styles.progressTitle}>
          My Medicines / मेरी दवाइयां
        </Text>

        <Text style={styles.count}>
          {medicines.length}
        </Text>

        <Text style={styles.progressSubtitle}>
          Total Saved Medicines
        </Text>
      </View>

      {/* Medicine List */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Today's Medicines
        </Text>

        <TouchableOpacity
          onPress={() => router.push('/history')}
        >
          <Text style={styles.viewAll}>
            View All
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2563EB"
          style={{ marginTop: 30 }}
        />
      ) : medicines.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}></Text>

          <Text style={styles.emptyTitle}>
            No Medicines Added
          </Text>

          <Text style={styles.emptyText}>
            Abhi koi medicine save nahi hai.
            Add Medicine button se medicine add karein.
          </Text>

          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/add-medicine')}
          >
            <Text style={styles.addButtonText}>
              + Add Medicine
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        medicines.map((medicine) => (
          <View
            key={String(medicine.id)}
            style={styles.medicineCard}
          >
            <View style={styles.medicineHeader}>
              <View style={styles.medicineIcon}>
                <Text style={{ fontSize: 23 }}></Text>
              </View>

              <View style={styles.medicineInfo}>
                <Text style={styles.medicineName}>
                  {medicine.name}
                </Text>

                <Text style={styles.medicineDosage}>
                  {medicine.dosage}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.detail}>
              Frequency: {medicine.frequency}
            </Text>

            <Text style={styles.detail}>
              Timing: {medicine.timing}
            </Text>

            <Text style={styles.detail}>
              Start: {medicine.startDate}
            </Text>

            <Text style={styles.detail}>
              End: {medicine.endDate}
            </Text>

            <TouchableOpacity
              style={styles.editButton}
              onPress={() =>
                router.push({
                  pathname: '/add-medicine',
                  params: { id: String(medicine.id) },
                })
              }
            >
              <Text style={styles.editButtonText}>
                 Edit Medicine
              </Text>
            </TouchableOpacity>
          </View>
        ))
      )}

      {/* Add New Medicine */}
      <TouchableOpacity
        style={styles.bottomAddButton}
        onPress={() => router.push('/add-medicine')}
      >
        <Text style={styles.bottomAddText}>
          + Add New Medicine
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FC',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  heading: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#172B4D',
    marginTop: 15,
  },

  welcome: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2563EB',
    marginTop: 15,
  },

  subtitle: {
    color: '#777',
    marginTop: 6,
    marginBottom: 20,
  },

  progressCard: {
    backgroundColor: '#2563EB',
    borderRadius: 16,
    padding: 22,
    marginBottom: 25,
  },

  progressTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },

  count: {
    color: '#fff',
    fontSize: 38,
    fontWeight: 'bold',
    marginTop: 10,
  },

  progressSubtitle: {
    color: '#E0E7FF',
    marginTop: 3,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#172B4D',
  },

  viewAll: {
    color: '#2563EB',
    fontWeight: '600',
  },

  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
  },

  emptyIcon: {
    fontSize: 40,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172B4D',
    marginTop: 12,
  },

  emptyText: {
    color: '#777',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },

  addButton: {
    backgroundColor: '#2563EB',
    padding: 13,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginTop: 18,
  },

  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  medicineCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E3EAF3',
  },

  medicineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  medicineIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#E8F0FF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  medicineInfo: {
    marginLeft: 12,
    flex: 1,
  },

  medicineName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#172B4D',
  },

  medicineDosage: {
    color: '#777',
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 14,
  },

  detail: {
    color: '#667085',
    marginTop: 7,
    fontSize: 13,
  },

  editButton: {
    backgroundColor: '#E8F0FF',
    padding: 11,
    borderRadius: 9,
    marginTop: 15,
    alignItems: 'center',
  },

  editButtonText: {
    color: '#2458B8',
    fontWeight: '600',
  },

  bottomAddButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },

  bottomAddText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
