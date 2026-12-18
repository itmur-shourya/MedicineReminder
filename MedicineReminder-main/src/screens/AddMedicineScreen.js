
import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';

const STORAGE_KEY = '@medicine_reminder_medicines';

const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseDate = (value) => {
  if (!value) return new Date();
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export default function AddMedicineScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('Once Daily');
  const [timing, setTiming] = useState('Morning');
  const [startDate, setStartDate] = useState(formatDate(new Date()));
  const [endDate, setEndDate] = useState(formatDate(new Date()));
  const [picker, setPicker] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadMedicine = async () => {
      if (!id) return;

      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const records = raw ? JSON.parse(raw) : [];
        const medicine = records.find(
          item => String(item.id) === String(id)
        );

        if (medicine) {
          setName(medicine.name || '');
          setDosage(medicine.dosage || '');
          setFrequency(medicine.frequency || 'Once Daily');
          setTiming(medicine.timing || 'Morning');
          setStartDate(medicine.startDate || formatDate(new Date()));
          setEndDate(medicine.endDate || formatDate(new Date()));
        } else {
          Alert.alert('Record not found', 'Medicine record nahi mila.');
          router.back();
        }
      } catch (error) {
        Alert.alert('Error', 'Medicine load nahi ho saki.');
      }
    };

    loadMedicine();
  }, [id]);

  const saveMedicine = async () => {
    if (!name.trim() || !dosage.trim()) {
      Alert.alert('Missing details', 'Medicine name aur dosage fill karein.');
      return;
    }

    const start = parseDate(startDate);
    const end = parseDate(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      Alert.alert('Invalid date', 'End date, start date se pehle nahi ho sakti.');
      return;
    }

    setLoading(true);

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const records = raw ? JSON.parse(raw) : [];
      const now = new Date().toISOString();

      if (id) {
        const updated = records.map(item =>
          String(item.id) === String(id)
            ? {
                ...item,
                name: name.trim(),
                dosage: dosage.trim(),
                frequency,
                timing,
                startDate,
                endDate,
                updatedAt: now,
              }
            : item
        );

        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(updated)
        );

        Alert.alert('Updated', 'Medicine update ho gayi.', [
          {
            text: 'OK',
            onPress: () => router.replace('/history'),
          },
        ]);
      } else {
        const newMedicine = {
          id: String(Date.now()),
          name: name.trim(),
          dosage: dosage.trim(),
          frequency,
          timing,
          startDate,
          endDate,
          createdAt: now,
        };

        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify([newMedicine, ...records])
        );

        Alert.alert('Saved', 'Medicine successfully save ho gayi.', [
          {
            text: 'OK',
            onPress: () => router.replace('/'),
          },
        ]);
      }
    } catch (error) {
      Alert.alert('Save error', 'Record save nahi hua. Dobara try karein.');
    } finally {
      setLoading(false);
    }
  };

  const renderOptions = (items, selected, onSelect) => (
    <View style={styles.options}>
      {items.map(item => (
        <TouchableOpacity
          key={item}
          style={[
            styles.option,
            selected === item && styles.selectedOption,
          ]}
          onPress={() => onSelect(item)}
        >
          <Text
            style={[
              styles.optionText,
              selected === item && styles.selectedText,
            ]}
          >
            {item}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>
        {id ? 'Edit Medicine' : 'Add New Medicine'}
      </Text>

      <Text style={styles.subtitle}>
        Apni medicine ki details enter karein.
      </Text>

      <Text style={styles.label}>Medicine Name / दवाई का नाम</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter medicine name"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Dosage / खुराक</Text>
      <TextInput
        style={styles.input}
        placeholder="Example: 1 Tablet"
        value={dosage}
        onChangeText={setDosage}
      />

      <Text style={styles.label}>Frequency / कितनी बार</Text>
      {renderOptions(
        ['Once Daily', 'Twice Daily', 'Three Times'],
        frequency,
        setFrequency
      )}

      <Text style={styles.label}>Timing / समय</Text>
      {renderOptions(
        ['Morning', 'Afternoon', 'Night'],
        timing,
        setTiming
      )}

      <Text style={styles.label}>Start Date / शुरू होने की तारीख</Text>

      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setPicker('start')}
      >
        <Text style={styles.dateText}>
          📅 {startDate} - तारीख चुनें
        </Text>
      </TouchableOpacity>

      <Text style={styles.label}>End Date / आखिरी तारीख</Text>

      <TouchableOpacity
        style={styles.dateButton}
        onPress={() => setPicker('end')}
      >
        <Text style={styles.dateText}>
          📅 {endDate} - तारीख चुनें
        </Text>
      </TouchableOpacity>

      {picker && (
        <DateTimePicker
          value={parseDate(picker === 'start' ? startDate : endDate)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          minimumDate={
            picker === 'end' ? parseDate(startDate) : undefined
          }
          onChange={(event, selectedDate) => {
            if (Platform.OS === 'android') {
              setPicker(null);
            }

            if (selectedDate) {
              if (picker === 'start') {
                const nextStart = formatDate(selectedDate);
                setStartDate(nextStart);

                if (parseDate(endDate) < selectedDate) {
                  setEndDate(nextStart);
                }
              } else {
                setEndDate(formatDate(selectedDate));
              }
            }
          }}
        />
      )}

      {Platform.OS === 'ios' && picker && (
        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => setPicker(null)}
        >
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[styles.saveButton, loading && styles.disabled]}
        onPress={saveMedicine}
        disabled={loading}
      >
        <Text style={styles.saveText}>
          {loading
            ? 'Saving...'
            : id
              ? 'Update Medicine / अपडेट करें'
              : 'Save Medicine / सेव करें'}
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
    paddingBottom: 50,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#172B4D',
    marginTop: 15,
  },
  subtitle: {
    color: '#777',
    marginTop: 7,
    marginBottom: 12,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#172B4D',
    marginTop: 18,
    marginBottom: 9,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#DCE3ED',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#DCE3ED',
    padding: 12,
    borderRadius: 10,
  },
  selectedOption: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  optionText: {
    color: '#555',
    fontSize: 12,
  },
  selectedText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  dateButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#DCE3ED',
    borderRadius: 12,
    padding: 16,
  },
  dateText: {
    color: '#172B4D',
    fontSize: 15,
  },
  doneButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 9,
    marginTop: 8,
  },
  doneText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },
  disabled: {
    opacity: 0.6,
  },
  saveText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
});
