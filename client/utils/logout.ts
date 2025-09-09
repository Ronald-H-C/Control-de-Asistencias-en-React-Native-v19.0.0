// client/utils/logout.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Alert } from 'react-native';

export const logout = async () => {
    try {
        await AsyncStorage.removeItem('token');
        router.replace('/_login');
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        Alert.alert('❌ Error al cerrar sesión');
    }
};
