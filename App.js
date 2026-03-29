import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  Modal,
  FlatList,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Switch,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';

// Önceden tanımlanmış ilaçlar
const PRESET_MEDICINES = [
  { name: 'Vitamin C', dosage: '1 tablet' },
  { name: 'Vitamin D', dosage: '1 damla' },
  { name: 'D vitamini', dosage: '1 tablet' },
  { name: 'B12 Vitamini', dosage: '1 tablet' },
  { name: 'Demir', dosage: '1 tablet' },
  { name: 'Kalsiyum', dosage: '1 tablet' },
  { name: 'Magnesium', dosage: '1 tablet' },
  { name: 'Çinko', dosage: '1 tablet' },
  { name: 'Omega-3', dosage: '1 kapsül' },
  { name: 'Probiyotik', dosage: '1 kapsül' },
  { name: 'Aspirin', dosage: '1 tablet' },
  { name: 'Parol', dosage: '1 tablet' },
  { name: 'Majezik', dosage: '1 tablet' },
  { name: 'Augmentin', dosage: '1 tablet' },
  { name: 'Nexium', dosage: '1 tablet' },
  { name: 'Cialis', dosage: '1 tablet' },
  { name: 'Lamisil', dosage: '1 tablet' },
  { name: 'Zyrtec', dosage: '1 tablet' },
  { name: 'Rennie', dosage: '1 tablet' },
  { name: 'Minoxil', dosage: '1 tablet' },
];

// Bildirimleri yapılandır
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [medicines, setMedicines] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeTab, setActiveTab] = useState('medicines'); // 'medicines' or 'weather'
  
  // Weather state
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(null);
  
  // Form state
  const [medicineName, setMedicineName] = useState('');
  const [dosage, setDosage] = useState('');
  const [remainingPills, setRemainingPills] = useState('');
  const [hour, setHour] = useState('08');
  const [minute, setMinute] = useState('00');
  const [repeatDays, setRepeatDays] = useState({
    Pazartesi: false,
    Salı: false,
    Çarşamba: false,
    Perşembe: false,
    Cuma: false,
    Cumartesi: false,
    Pazar: false,
  });

  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    registerForPushNotificationsAsync();
    loadMedicines();
    loadDarkMode();

    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log(notification);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log(response);
    });

    return () => {
      Notifications.removeNotificationSubscription(notificationListener.current);
      Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);

  const loadDarkMode = async () => {
    try {
      const stored = await AsyncStorage.getItem('darkMode');
      if (stored) {
        setDarkMode(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Tema yüklenirken hata:', e);
    }
  };

  const saveDarkMode = async (value) => {
    try {
      await AsyncStorage.setItem('darkMode', JSON.stringify(value));
      setDarkMode(value);
    } catch (e) {
      console.error('Tema kaydedilirken hata:', e);
    }
  };

  const loadMedicines = async () => {
    try {
      const stored = await AsyncStorage.getItem('medicines');
      if (stored) {
        setMedicines(JSON.parse(stored));
      }
    } catch (e) {
      console.error('İlaçlar yüklenirken hata:', e);
    }
  };

  const saveMedicines = async (newMedicines) => {
    try {
      await AsyncStorage.setItem('medicines', JSON.stringify(newMedicines));
      setMedicines(newMedicines);
    } catch (e) {
      console.error('İlaçlar kaydedilirken hata:', e);
    }
  };

  const scheduleNotification = async (medicine) => {
    const trigger = {
      hour: parseInt(medicine.hour),
      minute: parseInt(medicine.minute),
      repeats: true,
    };

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💊 İlaç Hatırlatması',
          body: `${medicine.name} - ${medicine.dosage} dozunu almayı unutmayın!`,
          data: { medicineId: medicine.id },
        },
        trigger,
      });
    } catch (e) {
      console.error('Bildirim planlanırken hata:', e);
    }
  };

  const cancelAllNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
  };

  const resetForm = () => {
    setMedicineName('');
    setDosage('');
    setRemainingPills('');
    setHour('08');
    setMinute('00');
    setRepeatDays({
      Pazartesi: false,
      Salı: false,
      Çarşamba: false,
      Perşembe: false,
      Cuma: false,
      Cumartesi: false,
      Pazar: false,
    });
    setEditingMedicine(null);
    setShowSuggestions(false);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (medicine) => {
    setEditingMedicine(medicine);
    setMedicineName(medicine.name);
    setDosage(medicine.dosage);
    setRemainingPills(medicine.remainingPills || '');
    setHour(String(medicine.hour || '08'));
    setMinute(String(medicine.minute || '00'));
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!medicineName.trim()) {
      Alert.alert('Hata', 'Lütfen ilaç adını girin');
      return;
    }
    if (!dosage.trim()) {
      Alert.alert('Hata', 'Lütfen dozu girin');
      return;
    }

    const selectedDays = Object.keys(repeatDays).filter(day => repeatDays[day]);
    
    if (editingMedicine) {
      const updated = medicines.map(m => 
        m.id === editingMedicine.id 
          ? { ...m, name: medicineName, dosage, remainingPills, hour, minute, days: selectedDays }
          : m
      );
      await saveMedicines(updated);
      await cancelAllNotifications();
      await Promise.all(updated.map(med => scheduleNotification(med).catch(err => console.error('Bildirim planlanamadı:', err))));
    } else {
      const newMedicine = {
        id: Date.now().toString(),
        name: medicineName,
        dosage,
        remainingPills: remainingPills ? parseInt(remainingPills) : null,
        hour,
        minute,
        days: selectedDays,
        createdAt: new Date().toISOString(),
      };
      const newList = [...medicines, newMedicine];
      await saveMedicines(newList);
      await scheduleNotification(newMedicine);
    }

    setModalVisible(false);
    resetForm();
    Alert.alert('Başarılı', `İlaç ${editingMedicine ? 'güncellendi' : 'eklendi'} ve bildirim ayarlandı!`);
  };

  const deleteMedicine = (id) => {
    Alert.alert(
      'İlaç Sil',
      'Bu ilacı silmek istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            const updated = medicines.filter(m => m.id !== id);
            await saveMedicines(updated);
            await cancelAllNotifications();
            await Promise.all(updated.map(med => scheduleNotification(med).catch(err => console.error('Bildirim planlanamadı:', err))));
          },
        },
      ]
    );
  };

  const updateRemainingPills = (id, newCount) => {
    const updated = medicines.map(m => 
      m.id === id 
        ? { ...m, remainingPills: parseInt(newCount) }
        : m
    );
    saveMedicines(updated);
  };

  const toggleDay = (day) => {
    setRepeatDays(prev => ({ ...prev, [day]: !prev[day] }));
  };

  const formatTime = (h, m) => {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  const selectPreset = (preset) => {
    setMedicineName(preset.name);
    setDosage(preset.dosage);
    setShowSuggestions(false);
  };

  const toggleTheme = () => {
    saveDarkMode(!darkMode);
  };

  // Hava durumu verilerini çek
  const fetchWeather = async () => {
    setWeatherLoading(true);
    setWeatherError(null);
    
    try {
      // Konum izni isteme
      const { status } = await Notifications.getPermissionsAsync();
      
      // Open-Meteo API - ücretsiz, API key gerektirmez
      // Varsayılan olarak İstanbul koordinatları
      const lat = 41.0082;
      const lon = 28.9784;
      
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      
      if (!response.ok) {
        throw new Error('Hava durumu alınamadı');
      }
      
      const data = await response.json();
      
      // Hava durumu kodunu metne dönüştür
      const weatherCode = data.current.weather_code;
      const weatherText = getWeatherDescription(weatherCode);
      const weatherIcon = getWeatherIcon(weatherCode);
      
      setWeather({
        temp: Math.round(data.current.temperature_2m),
        humidity: data.current.relative_humidity_2m,
        wind: Math.round(data.current.wind_speed_10m),
        description: weatherText,
        icon: weatherIcon,
        location: 'İstanbul',
        minTemp: Math.round(data.daily.temperature_2m_min[0]),
        maxTemp: Math.round(data.daily.temperature_2m_max[0]),
      });
    } catch (error) {
      setWeatherError(error.message);
    } finally {
      setWeatherLoading(false);
    }
  };

  const getWeatherDescription = (code) => {
    const codes = {
      0: 'Açık',
      1: 'Az Bulutlu',
      2: 'Parçalı Bulutlu',
      3: 'Bulutlu',
      45: 'Sisli',
      48: 'Sisli',
      51: 'Hafif Çiseleme',
      53: 'Çiseleme',
      55: 'Çiseleme',
      61: 'Hafif Yağmur',
      63: 'Yağmur',
      65: 'Şiddetli Yağmur',
      71: 'Hafif Kar',
      73: 'Kar',
      75: 'Şiddetli Kar',
      80: 'Hafif Sağanak',
      81: 'Sağanak',
      82: 'Şiddetli Sağanak',
      95: 'Gök Gürültülü',
      96: 'Gök Gürültülü',
      99: 'Gök Gürültülü',
    };
    return codes[code] || 'Bilinmiyor';
  };

  const getWeatherIcon = (code) => {
    if (code === 0) return '☀️';
    if (code === 1 || code === 2) return '⛅';
    if (code === 3) return '☁️';
    if (code === 45 || code === 48) return '🌫️';
    if (code >= 51 && code <= 55) return '🌧️';
    if (code >= 61 && code <= 65) return '🌧️';
    if (code >= 71 && code <= 75) return '❄️';
    if (code >= 80 && code <= 82) return '⛈️';
    if (code >= 95) return '⛈️';
    return '🌤️';
  };

  useEffect(() => {
    if (activeTab === 'weather' && !weather) {
      fetchWeather();
    }
  }, [activeTab]);

  // Tema renkleri
  const colors = {
    background: darkMode ? '#1A1A2E' : '#F5F7FA',
    surface: darkMode ? '#16213E' : '#FFFFFF',
    primary: '#4A90E2',
    text: darkMode ? '#FFFFFF' : '#333333',
    textSecondary: darkMode ? '#B0B0B0' : '#666666',
    border: darkMode ? '#2D2D44' : '#E0E0E0',
    inputBg: darkMode ? '#1F1F3D' : '#F5F7FA',
  };

  const renderMedicine = ({ item }) => (
    <View style={[styles.medicineCard, { backgroundColor: colors.surface }]}>
      <View style={styles.medicineInfo}>
        <Text style={[styles.medicineName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.medicineDosage, { color: colors.textSecondary }]}>{item.dosage}</Text>
        <Text style={[styles.medicineTime, { color: colors.primary }]}>⏰ {formatTime(item.hour, item.minute)}</Text>
        {item.remainingPills !== null && item.remainingPills !== undefined && (
          <View style={styles.remainingContainer}>
            <Text style={[styles.remainingLabel, { color: colors.textSecondary }]}>Kalan: </Text>
            <View style={styles.remainingCounter}>
              <TouchableOpacity 
                style={[styles.counterButton, { backgroundColor: colors.primary }]}
                onPress={() => updateRemainingPills(item.id, Math.max(0, item.remainingPills - 1))}
              >
                <Text style={styles.counterButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={[styles.remainingCount, { color: colors.text }]}>{item.remainingPills}</Text>
              <TouchableOpacity 
                style={[styles.counterButton, { backgroundColor: colors.primary }]}
                onPress={() => updateRemainingPills(item.id, item.remainingPills + 1)}
              >
                <Text style={styles.counterButtonText}>+</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.remainingUnit, { color: colors.textSecondary }]}>adet</Text>
          </View>
        )}
      </View>
      <View style={styles.medicineActions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]}
          onPress={() => openEditModal(item)}
        >
          <Text style={styles.actionButtonText}>Düzenle</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteMedicine(item.id)}
        >
          <Text style={styles.actionButtonText}>Sil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderWeather = () => (
    <View style={[styles.weatherContainer, { backgroundColor: colors.surface }]}>
      <Text style={[styles.weatherTitle, { color: colors.text }]}>🌤️ Hava Durumu</Text>
      
      {weatherLoading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : weatherError ? (
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>{weatherError}</Text>
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={fetchWeather}
          >
            <Text style={styles.retryButtonText}>Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
      ) : weather ? (
        <View style={styles.weatherInfo}>
          <View style={styles.weatherMain}>
            <Text style={styles.weatherIcon}>{weather.icon}</Text>
            <Text style={[styles.weatherTemp, { color: colors.text }]}>{weather.temp}°C</Text>
          </View>
          <Text style={[styles.weatherDesc, { color: colors.textSecondary }]}>{weather.description}</Text>
          <Text style={[styles.weatherLocation, { color: colors.textSecondary }]}>📍 {weather.location}</Text>
          
          <View style={styles.weatherDetails}>
            <View style={styles.weatherDetailItem}>
              <Text style={styles.weatherDetailIcon}>💧</Text>
              <Text style={[styles.weatherDetailValue, { color: colors.text }]}>{weather.humidity}%</Text>
              <Text style={[styles.weatherDetailLabel, { color: colors.textSecondary }]}>Nem</Text>
            </View>
            <View style={styles.weatherDetailItem}>
              <Text style={styles.weatherDetailIcon}>💨</Text>
              <Text style={[styles.weatherDetailValue, { color: colors.text }]}>{weather.wind} km/s</Text>
              <Text style={[styles.weatherDetailLabel, { color: colors.textSecondary }]}>Rüzgar</Text>
            </View>
            <View style={styles.weatherDetailItem}>
              <Text style={styles.weatherDetailIcon}>🌡️</Text>
              <Text style={[styles.weatherDetailValue, { color: colors.text }]}>{weather.minTemp}° / {weather.maxTemp}°</Text>
              <Text style={[styles.weatherDetailLabel, { color: colors.textSecondary }]}>Min / Max</Text>
            </View>
          </View>
        </View>
      ) : null}
      
      <TouchableOpacity 
        style={[styles.refreshButton, { borderColor: colors.primary }]}
        onPress={fetchWeather}
      >
        <Text style={[styles.refreshButtonText, { color: colors.primary }]}>🔄 Yenile</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>💊 İlaç Hatırlatıcı</Text>
            <Text style={styles.headerSubtitle}>İlaçlarınızı zamanında alın</Text>
          </View>
          <View style={styles.themeToggle}>
            <Text style={styles.themeIcon}>{darkMode ? '🌙' : '☀️'}</Text>
            <Switch
              value={darkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: '#767577', true: '#81b0ff' }}
              thumbColor={darkMode ? '#f5dd4b' : '#f4f3f4'}
            />
          </View>
        </View>
      </View>

      {/* Tab Buttons */}
      <View style={[styles.tabContainer, { backgroundColor: colors.surface }]}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'medicines' && styles.tabButtonActive]}
          onPress={() => setActiveTab('medicines')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'medicines' && styles.tabButtonTextActive]}>
            💊 İlaçlarım
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'weather' && styles.tabButtonActive]}
          onPress={() => setActiveTab('weather')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'weather' && styles.tabButtonTextActive]}>
            🌤️ Hava Durumu
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'medicines' ? (
        <>
          {medicines.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyIcon, { color: colors.text }]}>💊</Text>
              <Text style={[styles.emptyText, { color: colors.text }]}>Henüz ilaç eklemediniz</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>Aşağıdaki butona tıklayarak ilaç ekleyebilirsiniz</Text>
            </View>
          ) : (
            <FlatList
              data={medicines}
              renderItem={renderMedicine}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
            />
          )}

          <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={openAddModal}>
            <Text style={styles.addButtonText}>+ İlaç Ekle</Text>
          </TouchableOpacity>
        </>
      ) : (
        <ScrollView contentContainerStyle={styles.weatherScrollContainer}>
          {renderWeather()}
        </ScrollView>
      )}

      {/* Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
                  <Text style={[styles.modalTitle, { color: colors.text }]}>
                    {editingMedicine ? 'İlaç Düzenle' : 'Yeni İlaç Ekle'}
                  </Text>

                  {!editingMedicine && (
                    <TouchableOpacity 
                      style={[styles.suggestionButton, { borderColor: colors.primary }]}
                      onPress={() => setShowSuggestions(!showSuggestions)}
                    >
                      <Text style={[styles.suggestionButtonText, { color: colors.primary }]}>
                        {showSuggestions ? '▼ Önerileri Gizle' : '▶ Popüler İlaçlar'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {showSuggestions && !editingMedicine && (
                    <View style={[styles.suggestionContainer, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                      <FlatList
                        data={PRESET_MEDICINES}
                        keyExtractor={(item, index) => index.toString()}
                        renderItem={({ item }) => (
                          <TouchableOpacity 
                            style={[styles.suggestionItem, { borderBottomColor: colors.border }]}
                            onPress={() => selectPreset(item)}
                          >
                            <Text style={[styles.suggestionName, { color: colors.text }]}>{item.name}</Text>
                            <Text style={[styles.suggestionDosage, { color: colors.textSecondary }]}>{item.dosage}</Text>
                          </TouchableOpacity>
                        )}
                        showsVerticalScrollIndicator={false}
                        style={styles.suggestionList}
                      />
                    </View>
                  )}

                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>İlaç Adı</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                      value={medicineName}
                      onChangeText={setMedicineName}
                      placeholder="Örn: Vitamin C"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>Doz</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                      value={dosage}
                      onChangeText={setDosage}
                      placeholder="Örn: 1 tablet"
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>Kalan Adet (Opsiyonel)</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                      value={remainingPills}
                      onChangeText={setRemainingPills}
                      placeholder="Örn: 30"
                      placeholderTextColor={colors.textSecondary}
                      keyboardType="number-pad"
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>Hatırlatma Saati</Text>
                    <View style={styles.timeInputContainer}>
                      <TextInput
                        style={[styles.input, styles.timeInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                        value={hour}
                        onChangeText={setHour}
                        keyboardType="number-pad"
                        maxLength={2}
                        placeholder="08"
                        placeholderTextColor={colors.textSecondary}
                      />
                      <Text style={[styles.timeSeparator, { color: colors.text }]}>:</Text>
                      <TextInput
                        style={[styles.input, styles.timeInput, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                        value={minute}
                        onChangeText={setMinute}
                        keyboardType="number-pad"
                        maxLength={2}
                        placeholder="00"
                        placeholderTextColor={colors.textSecondary}
                      />
                    </View>
                  </View>

                  <View style={styles.daysContainer}>
                    <Text style={[styles.inputLabel, { color: colors.text }]}>Günler</Text>
                    <View style={styles.daysGrid}>
                      {Object.keys(repeatDays).map(day => (
                        <TouchableOpacity
                          key={day}
                          style={[
                            styles.dayButton,
                            repeatDays[day] && styles.dayButtonActive,
                            { backgroundColor: colors.inputBg, borderColor: colors.border }
                          ]}
                          onPress={() => toggleDay(day)}
                        >
                          <Text style={[
                            styles.dayButtonText,
                            repeatDays[day] && styles.dayButtonTextActive
                          ]}>
                            {day.substring(0, 3)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.cancelButton, { backgroundColor: colors.border }]}
                      onPress={() => {
                        setModalVisible(false);
                        resetForm();
                      }}
                    >
                      <Text style={[styles.modalButtonText, { color: colors.text }]}>İptal</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.saveButton, { backgroundColor: colors.primary }]}
                      onPress={handleSave}
                    >
                      <Text style={styles.modalButtonText}>Kaydet</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

async function registerForPushNotificationsAsync() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.log('Bildirim izni alınamadı');
    return;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'İlaç Hatırlatmaları',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF6B6B',
    });
  }

  return;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    backgroundColor: '#4A90E2',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 5,
  },
  themeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themeIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
    padding: 4,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabButtonActive: {
    backgroundColor: '#4A90E2',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tabButtonTextActive: {
    color: '#FFFFFF',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  listContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  medicineCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  medicineInfo: {
    flex: 1,
  },
  medicineName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  medicineDosage: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  medicineTime: {
    fontSize: 16,
    color: '#4A90E2',
    fontWeight: '600',
    marginTop: 8,
  },
  remainingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  remainingLabel: {
    fontSize: 14,
    color: '#666',
  },
  remainingCounter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  counterButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  remainingCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    minWidth: 30,
    textAlign: 'center',
  },
  remainingUnit: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  medicineActions: {
    flexDirection: 'column',
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  editButton: {
    backgroundColor: '#4A90E2',
  },
  deleteButton: {
    backgroundColor: '#FF6B6B',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
  },
  addButton: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: '#4A90E2',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  weatherScrollContainer: {
    padding: 20,
  },
  weatherContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  weatherTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  weatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  weatherIcon: {
    fontSize: 60,
    marginRight: 15,
  },
  weatherTemp: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#333',
  },
  weatherDesc: {
    fontSize: 18,
    color: '#666',
    marginBottom: 5,
  },
  weatherLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  weatherDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 10,
  },
  weatherDetailItem: {
    alignItems: 'center',
  },
  weatherDetailIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  weatherDetailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  weatherDetailLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  errorContainer: {
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  retryButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  refreshButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  refreshButtonText: {
    color: '#4A90E2',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 30,
    paddingBottom: 50,
    maxHeight: '85%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  suggestionButton: {
    borderWidth: 1,
    borderColor: '#4A90E2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
  },
  suggestionButtonText: {
    color: '#4A90E2',
    fontWeight: '600',
    textAlign: 'center',
  },
  suggestionContainer: {
    maxHeight: 150,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 15,
    overflow: 'hidden',
  },
  suggestionList: {
    maxHeight: 140,
  },
  suggestionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  suggestionDosage: {
    fontSize: 12,
    color: '#666',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  timeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeInput: {
    flex: 1,
    textAlign: 'center',
  },
  timeSeparator: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 10,
  },
  daysContainer: {
    marginBottom: 30,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayButton: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dayButtonActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  dayButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  dayButtonTextActive: {
    color: '#FFFFFF',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#4A90E2',
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
