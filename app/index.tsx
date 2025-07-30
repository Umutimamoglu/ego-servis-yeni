import { getAllRecords } from '@/utils/storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { MaintenanceRecord } from '../@types';
import MaintenanceCard from '../components/MaintenanceCard';
import FormScreen from './FormScreen';

const HomeScreen: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentScreen, setCurrentScreen] = useState<'home' | 'form'>('home');
    const [selectedRecord, setSelectedRecord] = useState<number | null>(null);
    const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([]);

    useEffect(() => {
        const loadRecords = async () => {
            const stored = await getAllRecords();
            if (stored) {
                setMaintenanceRecords(stored);
            }
        };
        loadRecords();
    }, []);

    const filteredRecords = maintenanceRecords.filter(record =>
        record.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.technician.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const renderRecord = ({ item }: { item: MaintenanceRecord }) => (
        <MaintenanceCard
            record={item}
            onPress={() => navigateToForm(item.id)}
        />
    );

    const navigateToForm = (recordId?: number) => {
        if (recordId) setSelectedRecord(recordId);
        setCurrentScreen('form');
    };

    const navigateToHome = async () => {
        setSelectedRecord(null);
        setCurrentScreen('home');

        const updatedRecords = await getAllRecords();
        setMaintenanceRecords(updatedRecords);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#DC2626" />

            {currentScreen === 'form' ? (
                <FormScreen
                    onNavigateBack={navigateToHome}
                    recordId={selectedRecord}
                />
            ) : (
                <>
                    <View style={styles.header}>
                        <View style={styles.headerTitle}>
                            <View style={styles.logoContainer}>
                                <Text style={styles.logoText}>EGO</Text>
                            </View>
                            <Text style={styles.headerText}>Otobüs Bakım Takip</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={() => navigateToForm()}
                        >
                            <MaterialCommunityIcons name="plus" size={20} color="#DC2626" />
                            <Text style={styles.addButtonText}>Yeni</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.searchContainer}>
                        <View style={styles.searchBar}>
                            <MaterialCommunityIcons name="magnify" size={20} color="#6B7280" />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Plaka, teknisyen veya bakım türü ara..."
                                placeholderTextColor="#6B7280"
                                value={searchTerm}
                                onChangeText={setSearchTerm}
                            />
                        </View>
                        <TouchableOpacity style={styles.filterButton}>
                            <MaterialCommunityIcons name="filter-variant" size={20} color="#DC2626" />
                        </TouchableOpacity>
                    </View>

                    <FlatList
                        data={filteredRecords}
                        renderItem={renderRecord}
                        keyExtractor={item => item.id.toString()}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                    />
                </>
            )}
        </View>
    );
};

export default HomeScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF', // ekranın genel arka planı
    },

    header: {
        backgroundColor: '#DC2626',
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 48,
        paddingHorizontal: 16,
        paddingBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    headerTitle: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoContainer: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        marginRight: 12,
    },
    logoText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#DC2626',
        letterSpacing: 1,
    },
    headerText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    addButtonText: {
        color: '#DC2626',
        fontWeight: '600',
        marginLeft: 6,
    },
    searchContainer: {
        flexDirection: 'row',
        padding: 16,
        gap: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        color: '#1E293B',
        fontSize: 16,
        paddingVertical: 12,
    },
    filterButton: {
        backgroundColor: '#FEF2F2',
        borderRadius: 12,
        padding: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FECACA',
    },
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
});