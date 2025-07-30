import CheckItem from '@/components/CheckItem';
import { getAllRecords } from '@/utils/storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { FormData, MaintenanceRecord } from '../@types';

interface FormScreenProps {
  onNavigateBack: () => void;
  recordId: number | null;
}

const FormScreen: React.FC<FormScreenProps> = ({ onNavigateBack, recordId }) => {
  const [formData, setFormData] = useState<FormData>({
    plate: '',
    date: '',
    km: '',
    type: 'Periyodik',
    technician: '',
    checks: {
      bodywork: { status: null, notes: '' },
      windows: { status: null, notes: '' },
      tireTread: { status: null, notes: '' },
      tirePressure: { status: null, notes: '' },
      wheels: { status: null, notes: '' },
      oilLevel: { status: null, notes: '' },
      coolant: { status: null, notes: '' },
      fuelFilter: { status: null, notes: '' },
      airFilter: { status: null, notes: '' },
      exhaust: { status: null, notes: '' },
      brakePads: { status: null, notes: '' },
      brakeFluid: { status: null, notes: '' },
      shockAbsorbers: { status: null, notes: '' },
      tierods: { status: null, notes: '' },
      battery: { status: null, notes: '' },
      lights: { status: null, notes: '' },
      ac: { status: null, notes: '' },
    },
    completedWork: '',
    postTests: {
      idleBalance: { status: null, notes: '' },
      temperature: { status: null, notes: '' },
      abnormalSounds: { status: null, notes: '' },
      brakePerformance: { status: null, notes: '' },
      gearShifts: { status: null, notes: '' },
      steering: { status: null, notes: '' },
      leaks: { status: null, notes: '' },
      obdScan: { status: null, notes: '' },
    },
  });

  const scrollY = useRef(new Animated.Value(0)).current;

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 0.4],
    extrapolate: 'clamp',
  });

  useEffect(() => {
    const loadRecordForEdit = async () => {
      if (recordId !== null) {
        const records = await getAllRecords();
        const found = records.find(r => r.id === recordId);
        if (found) {
          const { id, status, ...rest } = found;
          setFormData(prev => ({
            ...prev,
            ...rest,
          }));
        }
      }
    };
    loadRecordForEdit();
  }, [recordId]);

  const handleCheckChange = (
    category: 'checks' | 'postTests',
    item: string,
    field: 'status' | 'notes' | 'files',
    value: any
  ) => {
    setFormData(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [item]: {
          ...prev[category][item],
          [field]: value,
        },
      },
    }));
  };

  const handleSave = async () => {
    try {
      const all = await getAllRecords();

      let updatedRecords: MaintenanceRecord[] = [];

      if (recordId !== null) {
        updatedRecords = all.map(r =>
          r.id === recordId ? { ...r, ...formData } : r
        );
      } else {
        const newRecord: MaintenanceRecord = {
          ...formData,
          id: Date.now(),
          status: 'pending',
        };
        updatedRecords = [...all, newRecord];
      }

      await AsyncStorage.setItem('maintenanceRecords', JSON.stringify(updatedRecords));

      Alert.alert('Başarılı', 'Kayıt işlemi tamamlandı.', [
        { text: 'Tamam', onPress: onNavigateBack },
      ]);
    } catch (error) {
      console.error('Kayıt sırasında hata:', error);
      Alert.alert('Hata', 'Kayıt sırasında bir hata oluştu.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
          <TouchableOpacity onPress={onNavigateBack} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Bakım/Onarım Formu</Text>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveButtonText}>Kaydet</Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
        >

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <MaterialCommunityIcons name="file-document" size={22} color="#DC2626" />
              </View>
              <Text style={styles.sectionTitle}>A. GENEL BİLGİLER</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Araç Plakası</Text>
              <TextInput
                style={styles.input}
                placeholder="06 ABC 1234"
                placeholderTextColor="#94A3B8"
                value={formData.plate}
                onChangeText={text => setFormData({ ...formData, plate: text })}
              />
            </View>

            <View style={styles.inputRow}>
              <View style={[styles.inputGroup, styles.inputGroupHalf]}>
                <Text style={styles.inputLabel}>Bakım Tarihi</Text>
                <View style={styles.inputWithIcon}>
                  <MaterialCommunityIcons name="calendar" size={18} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.inputWithIconPadding]}
                    placeholder="18.4.2025"
                    placeholderTextColor="#94A3B8"
                    value={formData.date}
                    onChangeText={text => setFormData({ ...formData, date: text })}
                  />
                </View>
              </View>
              <View style={[styles.inputGroup, styles.inputGroupHalf]}>
                <Text style={styles.inputLabel}>Kilometre</Text>
                <View style={styles.inputWithIcon}>
                  <MaterialCommunityIcons name="speedometer" size={18} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.inputWithIconPadding]}
                    placeholder="350000"
                    placeholderTextColor="#94A3B8"
                    value={formData.km}
                    onChangeText={text => setFormData({ ...formData, km: text })}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={[styles.inputGroup, styles.inputGroupHalf]}>
                <Text style={styles.inputLabel}>Bakım Türü</Text>
                <View style={styles.selectContainer}>
                  <TouchableOpacity
                    style={[
                      styles.selectButton,
                      formData.type === 'Periyodik' && { backgroundColor: '#DBE9FE' },
                    ]}
                    onPress={() => setFormData({ ...formData, type: 'Periyodik' })}
                  >
                    <Text
                      style={{
                        fontWeight: '600',
                        color: formData.type === 'Periyodik' ? '#000000' : '#475569',
                      }}
                    >
                      Periyodik
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.selectButton,
                      formData.type === 'Arıza' && { backgroundColor: '#FED8AA' },
                    ]}
                    onPress={() => setFormData({ ...formData, type: 'Arıza' })}
                  >
                    <Text
                      style={{
                        fontWeight: '600',
                        color: formData.type === 'Arıza' ? '#000000' : '#475569',
                      }}
                    >
                      Arıza
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.inputGroup, styles.inputGroupHalf]}>
                <Text style={styles.inputLabel}>Teknisyen Adı</Text>
                <View style={styles.inputWithIcon}>
                  <MaterialCommunityIcons name="account" size={18} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, styles.inputWithIconPadding]}
                    placeholder="Ahmet Yılmaz"
                    placeholderTextColor="#94A3B8"
                    value={formData.technician}
                    onChangeText={text => setFormData({ ...formData, technician: text })}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* B. Bakım Öncesi Kontroller */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>B. BAKIM ÖNCESİ KONTROLLER</Text>

            {/* 1. Dış Gövde ve Şasi */}
            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>1. Dış Gövde ve Şasi</Text>
              <CheckItem
                label="Kaporta (çizik, ezik, pas)"
                value={formData.checks.bodywork}
                onChange={(field, value) => handleCheckChange('checks', 'bodywork', field, value)}
              />
              <CheckItem
                label="Camlar ve aynalar"
                value={formData.checks.windows}
                onChange={(field, value) => handleCheckChange('checks', 'windows', field, value)}
              />
              <CheckItem
                label="Lastik diş derinliği"
                value={formData.checks.tireTread}
                onChange={(field, value) => handleCheckChange('checks', 'tireTread', field, value)}
              />
              <CheckItem
                label="Lastik hava basıncı"
                value={formData.checks.tirePressure}
                onChange={(field, value) => handleCheckChange('checks', 'tirePressure', field, value)}
              />
              <CheckItem
                label="Jant ve bijonlar"
                value={formData.checks.wheels}
                onChange={(field, value) => handleCheckChange('checks', 'wheels', field, value)}
              />
            </View>

            {/* 2. Motor ve Yakıt Sistemi */}
            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>2. Motor ve Yakıt Sistemi</Text>
              <CheckItem
                label="Motor yağı seviyesi"
                value={formData.checks.oilLevel}
                onChange={(field, value) => handleCheckChange('checks', 'oilLevel', field, value)}
              />
              <CheckItem
                label="Soğutma suyu/antifriz"
                value={formData.checks.coolant}
                onChange={(field, value) => handleCheckChange('checks', 'coolant', field, value)}
              />
              <CheckItem
                label="Yakıt filtresi"
                value={formData.checks.fuelFilter}
                onChange={(field, value) => handleCheckChange('checks', 'fuelFilter', field, value)}
              />
              <CheckItem
                label="Hava filtresi"
                value={formData.checks.airFilter}
                onChange={(field, value) => handleCheckChange('checks', 'airFilter', field, value)}
              />
              <CheckItem
                label="Egzoz sistemi kaçakları"
                value={formData.checks.exhaust}
                onChange={(field, value) => handleCheckChange('checks', 'exhaust', field, value)}
              />
            </View>

            {/* 3. Fren ve Süspansiyon */}
            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>3. Fren ve Süspansiyon</Text>
              <CheckItem
                label="Fren balataları"
                value={formData.checks.brakePads}
                onChange={(field, value) => handleCheckChange('checks', 'brakePads', field, value)}
              />
              <CheckItem
                label="Fren hidroliği"
                value={formData.checks.brakeFluid}
                onChange={(field, value) => handleCheckChange('checks', 'brakeFluid', field, value)}
              />
              <CheckItem
                label="Amortisörler"
                value={formData.checks.shockAbsorbers}
                onChange={(field, value) => handleCheckChange('checks', 'shockAbsorbers', field, value)}
              />
              <CheckItem
                label="Rot başları"
                value={formData.checks.tierods}
                onChange={(field, value) => handleCheckChange('checks', 'tierods', field, value)}
              />
            </View>

            {/* 4. Elektrik ve Aydınlatma */}
            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>4. Elektrik ve Aydınlatma</Text>
              <CheckItem
                label="Akü voltajı (12.6V+)"
                value={formData.checks.battery}
                onChange={(field, value) => handleCheckChange('checks', 'battery', field, value)}
              />
              <CheckItem
                label="Far ve sinyal lambaları"
                value={formData.checks.lights}
                onChange={(field, value) => handleCheckChange('checks', 'lights', field, value)}
              />
              <CheckItem
                label="Klima çalışması"
                value={formData.checks.ac}
                onChange={(field, value) => handleCheckChange('checks', 'ac', field, value)}
              />
            </View>
          </View>

          {/* C. Bakım/Onarım Yapılan İşlemler */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>C. BAKIM/ONARIM YAPILAN İŞLEMLER</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Yapılan işlemleri detaylı olarak yazınız..."
              placeholderTextColor="#9CA3AF"
              value={formData.completedWork}
              onChangeText={text => setFormData({ ...formData, completedWork: text })}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
          {/* D. Bakım Sonrası Testler */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>D. BAKIM SONRASI TESTLER</Text>

            {/* 1. Motor Çalıştırma Testi */}
            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>1. Motor Çalıştırma Testi</Text>
              <CheckItem
                label="Rölanti dengesi"
                value={formData.postTests.idleBalance}
                onChange={(field, value) => handleCheckChange('postTests', 'idleBalance', field, value)}
              />
              <CheckItem
                label="Hararet kontrolü"
                value={formData.postTests.temperature}
                onChange={(field, value) => handleCheckChange('postTests', 'temperature', field, value)}
              />
              <CheckItem
                label="Anormal ses/vibrasyon"
                value={formData.postTests.abnormalSounds}
                onChange={(field, value) => handleCheckChange('postTests', 'abnormalSounds', field, value)}
              />
            </View>

            {/* 2. Test Sürüşü */}
            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>2. Test Sürüşü (10 KM)</Text>
              <CheckItem
                label="Fren performansı"
                value={formData.postTests.brakePerformance}
                onChange={(field, value) => handleCheckChange('postTests', 'brakePerformance', field, value)}
              />
              <CheckItem
                label="Vites geçişleri"
                value={formData.postTests.gearShifts}
                onChange={(field, value) => handleCheckChange('postTests', 'gearShifts', field, value)}
              />
              <CheckItem
                label="Direksiyon hizalama"
                value={formData.postTests.steering}
                onChange={(field, value) => handleCheckChange('postTests', 'steering', field, value)}
              />
            </View>

            {/* 3. Son Kontroller */}
            <View style={styles.subSection}>
              <Text style={styles.subSectionTitle}>3. Son Kontroller</Text>
              <CheckItem
                label="Sıvı kaçakları"
                value={formData.postTests.leaks}
                onChange={(field, value) => handleCheckChange('postTests', 'leaks', field, value)}
              />
              <CheckItem
                label="OBD-II arıza taraması"
                value={formData.postTests.obdScan}
                onChange={(field, value) => handleCheckChange('postTests', 'obdScan', field, value)}
              />
            </View>
          </View>

          {/* E. Onay ve Belgelendirme */}
          <View style={[styles.section, styles.lastSection]}>
            <Text style={styles.sectionTitle}>E. ONAY VE BELGELENDİRME</Text>
            <View style={styles.signatureRow}>
              <TouchableOpacity style={styles.signatureBox}>
                <MaterialCommunityIcons name="draw" size={32} color="#9CA3AF" />
                <Text style={styles.signatureLabel}>Teknisyen İmzası</Text>
                <Text style={styles.signatureHint}>İmza eklemek için tıklayın</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.signatureBox}>
                <MaterialCommunityIcons name="draw" size={32} color="#9CA3AF" />
                <Text style={styles.signatureLabel}>Kalite Kontrol İmzası</Text>
                <Text style={styles.signatureHint}>İmza eklemek için tıklayın</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default FormScreen;

// src/screens/FormScreen.tsx - Styles (FormScreen dosyasının sonuna eklenecek)

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',

  },
  flex: {
    flex: 1,
  },
  header: {

    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: Platform.OS === 'ios' ? 48 : StatusBar.currentHeight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 10,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: 16,
  },
  logoContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 10,
  },
  logoText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#DC2626',
    letterSpacing: 1,
  },
  headerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  saveButton: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,

  },
  saveButtonText: {
    color: '#DC2626',
    fontWeight: '600',
    fontSize: 14,
  },
  content: {
    flex: 1,
  },

  lastSection: {
    marginBottom: 16,
  },

  subSection: {
    marginBottom: 20,
  },
  subSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },

  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },

  selectButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  selectButtonActive: {
    backgroundColor: '#DC2626',
    borderColor: '#B91C1C',
  },
  selectButtonText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  selectButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  signatureRow: {
    flexDirection: 'row',
    gap: 12,
  },
  signatureBox: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
    backgroundColor: '#F8FAFC',
  },
  signatureLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
  },
  signatureHint: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionIconContainer: {
    backgroundColor: '#FEF2F2',
    padding: 8,
    borderRadius: 10,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: 0.5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputGroupHalf: {
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#0F172A',
    fontWeight: '500',
  },
  inputWithIcon: {
    position: 'relative',
    justifyContent: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    zIndex: 1,
  },
  inputWithIconPadding: {
    paddingLeft: 48,
  },
  selectContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    gap: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

});
