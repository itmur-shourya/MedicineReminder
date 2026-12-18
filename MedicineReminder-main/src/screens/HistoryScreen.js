
import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';

const STORAGE_KEY = '@medicine_reminder_medicines';

export default function HistoryScreen() {
  const router = useRouter();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMedicines = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const records = raw ? JSON.parse(raw) : [];
      setMedicines(Array.isArray(records) ? records : []);
    } catch (error) {
      Alert.alert('Error', 'Medicine history load nahi ho saki.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadMedicines();
    }, [])
  );

  const deleteMedicine = (medicine) => {
    Alert.alert(
      'Delete Medicine',
      `Kya aap "${medicine.name}" ka record delete karna chahte hain?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const raw = await AsyncStorage.getItem(STORAGE_KEY);
              const records = raw ? JSON.parse(raw) : [];

              const updated = records.filter(
                item => String(item.id) !== String(medicine.id)
              );

              await AsyncStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(updated)
              );

              setMedicines(updated);
            } catch (error) {
              Alert.alert('Error', 'Record delete nahi hua.');
            }
          },
        },
      ]
    );
  };

  const renderMedicine = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.medicineName}>{item.name}</Text>

      <Text style={styles.detail}>
        Dosage: {item.dosage}
      </Text>

      <Text style={styles.detail}>
        Frequency: {item.frequency}
      </Text>

      <Text style={styles.detail}>
        Timing: {item.timing}
      </Text>

      <Text style={styles.detail}>
        📅 {item.startDate} से {item.endDate}
      </Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            router.push({
              pathname: '/add-medicine',
              params: { id: String(item.id) },
            })
          }
        >
          <Text style={styles.editText}>✏️ Edit / अपडेट</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteMedicine(item)}
        >
          <Text style={styles.deleteText}>🗑 Delete / हटाएं</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        Medicine History / दवाई रिकॉर्ड
      </Text>

      <Text style={styles.subtitle}>
        Aapke saved medicine records yahan dikhenge.
      </Text>

      {loading ? (
        <Text style={styles.empty}>Loading records...</Text>
      ) : (
        <FlatList
          data={medicines}
          keyExtractor={item => String(item.id)}
          renderItem={renderMedicine}
          contentContainerStyle={
            medicines.length ? styles.list : styles.emptyList
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              Abhi koi medicine saved nahi hai.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FC',
    padding: 18,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#172B4D',
    marginTop: 18,
  },
  subtitle: {
    color: '#777',
    marginTop: 8,
    marginBottom: 15,
  },
  list: {
    paddingBottom: 30,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  empty: {
    textAlign: 'center',
    color: '#777',
    marginTop: 25,
    fontSize: 15,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#E3EAF3',
  },
  medicineName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172B4D',
  },
  detail: {
    color: '#667085',
    marginTop: 6,
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#E8F0FF',
    padding: 11,
    borderRadius: 9,
    alignItems: 'center',
  },
  editText: {
    color: '#2458B8',
    fontWeight: '600',
    fontSize: 12,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FDECEC',
    padding: 11,
    borderRadius: 9,
    alignItems: 'center',
  },
  deleteText: {
    color: '#C62828',
    fontWeight: '600',
    fontSize: 12,
  },
});
