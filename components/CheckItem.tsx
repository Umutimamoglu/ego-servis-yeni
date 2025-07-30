// src/components/CheckItem.tsx
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import React from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { CheckItem as CheckItemType } from '../@types';

// CheckItem type'ına files alanı eklenmelidir
interface ExtendedCheckItemType extends CheckItemType {
    files?: {
        name: string;
        uri: string;
        size?: number;
        mimeType?: string;
    }[];
}

interface CheckItemProps {
    label: string;
    value: ExtendedCheckItemType;
    onChange: (field: 'status' | 'notes' | 'files', value: any) => void;
}

const CheckItem: React.FC<CheckItemProps> = ({ label, value, onChange }) => {
    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: '*/*', // Tüm dosya tiplerini kabul et
                copyToCacheDirectory: true,
                multiple: true, // Birden fazla dosya seçimine izin ver
            });

            // Yeni API kullanımı
            if (!result.canceled && result.assets) {
                const newFiles = result.assets.map(asset => ({
                    name: asset.name,
                    uri: asset.uri,
                    size: asset.size,
                    mimeType: asset.mimeType,
                }));

                const currentFiles = value.files || [];
                onChange('files', [...currentFiles, ...newFiles]);
            }
        } catch (err) {
            Alert.alert('Hata', 'Dosya seçilirken bir hata oluştu.');
            console.error(err);
        }
    };

    const removeFile = (index: number) => {
        const currentFiles = value.files || [];
        const updatedFiles = currentFiles.filter((_, i) => i !== index);
        onChange('files', updatedFiles);
    };

    const formatFileSize = (bytes?: number) => {
        if (!bytes) return '';
        const kb = bytes / 1024;
        if (kb < 1024) return `${kb.toFixed(1)} KB`;
        const mb = kb / 1024;
        return `${mb.toFixed(1)} MB`;
    };



    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.buttons}>
                <TouchableOpacity
                    onPress={() => onChange('status', true)}
                    style={[
                        styles.button,
                        value.status === true && styles.buttonActive,
                        value.status === true && styles.buttonSuccess,
                    ]}
                >
                    <MaterialCommunityIcons
                        name="check-circle"
                        size={20}
                        color={value.status === true ? '#FFFFFF' : '#059669'}
                    />
                    <Text style={[
                        styles.buttonText,
                        value.status === true && styles.buttonTextActive
                    ]}>
                        Yapıldı
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => onChange('status', false)}
                    style={[
                        styles.button,
                        value.status === false && styles.buttonActive,
                        value.status === false && styles.buttonError,
                    ]}
                >
                    <MaterialCommunityIcons
                        name="close-circle"
                        size={20}
                        color={value.status === false ? '#FFFFFF' : '#DC2626'}
                    />
                    <Text style={[
                        styles.buttonText,
                        value.status === false && styles.buttonTextActive
                    ]}>
                        Yapılmadı
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Not alanı her zaman görünür */}
            <View style={[
                styles.notesContainer,
                value.status === false && styles.notesContainerError
            ]}>
                {value.status === false && (
                    <View style={styles.alertIconContainer}>
                        <MaterialCommunityIcons
                            name="alert-circle"
                            size={18}
                            color="#DC2626"
                        />
                    </View>
                )}
                <TextInput
                    style={[
                        styles.notesInput,
                        value.status === false && styles.notesInputError
                    ]}
                    placeholder={
                        value.status === false
                            ? "Neden yapılmadı? Detaylı açıklama yazınız..."
                            : "Not ekleyebilirsiniz..."
                    }
                    placeholderTextColor="#94A3B8"
                    value={value.notes}
                    onChangeText={text => onChange('notes', text)}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                />
            </View>

            {/* Dosya Seçme Alanı */}
            <View style={styles.fileSection}>
                <TouchableOpacity style={styles.fileButton} onPress={pickDocument}>
                    <MaterialCommunityIcons name="paperclip" size={20} color="#64748B" />
                    <Text style={styles.fileButtonText}>Dosya Ekle</Text>
                </TouchableOpacity>

                {/* Eklenen Dosyalar */}
                {value.files && value.files.length > 0 && (
                    <View style={styles.fileList}>
                        {value.files.map((file, index) => (
                            <View key={index} style={styles.fileItem}>
                                <MaterialCommunityIcons
                                    name="file-document"
                                    size={20}
                                    color="#64748B"
                                />
                                <View style={styles.fileInfo}>
                                    <Text style={styles.fileName} numberOfLines={1}>
                                        {file.name}
                                    </Text>
                                    {file.size && (
                                        <Text style={styles.fileSize}>
                                            {formatFileSize(file.size)}
                                        </Text>
                                    )}
                                </View>
                                <TouchableOpacity
                                    onPress={() => removeFile(index)}
                                    style={styles.removeFileButton}
                                >
                                    <MaterialCommunityIcons
                                        name="close-circle"
                                        size={20}
                                        color="#DC2626"
                                    />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0F172A',
        marginBottom: 12,
    },
    buttons: {
        flexDirection: 'row',
        gap: 12,
    },
    button: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E2E8F0',
        backgroundColor: '#F8FAFC',
        gap: 8,
    },
    buttonActive: {
        borderWidth: 2,
    },
    buttonSuccess: {
        backgroundColor: '#059669',
        borderColor: '#047857',
    },
    buttonError: {
        backgroundColor: '#DC2626',
        borderColor: '#B91C1C',
    },
    buttonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    buttonTextActive: {
        color: '#FFFFFF',
    },
    notesContainer: {
        marginTop: 16,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        padding: 12,
        backgroundColor: '#F8FAFC',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    notesContainerError: {
        backgroundColor: '#FEF2F2',
        borderColor: '#FECACA',
    },
    alertIconContainer: {
        backgroundColor: '#FFFFFF',
        padding: 4,
        borderRadius: 8,
        marginTop: 2,
    },
    notesInput: {
        flex: 1,
        minHeight: 80,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        padding: 12,
        fontSize: 14,
        textAlignVertical: 'top',
        color: '#0F172A',
        backgroundColor: '#FFFFFF',
        fontWeight: '500',
    },
    notesInputError: {
        borderColor: '#FECACA',
    },
    fileSection: {
        marginTop: 12,
    },
    fileButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 12,
        backgroundColor: '#2563EB',
        gap: 10,
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    fileButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    fileList: {
        marginTop: 12,
        gap: 8,
    },
    fileItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#F8FAFC',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 8,
    },
    fileInfo: {
        flex: 1,
        marginLeft: 8,
    },
    fileName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#0F172A',
    },
    fileSize: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2,
    },
    removeFileButton: {
        padding: 4,
    },
});

export default CheckItem;