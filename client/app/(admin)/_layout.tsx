import { Redirect, Slot } from 'expo-router';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AdminLayout() {
    const [authorized, setAuthorized] = useState<boolean | null>(null);

    useEffect(() => {
        const checkRole = async () => {
            const token = await AsyncStorage.getItem('token');
            const userData = await AsyncStorage.getItem('user');
            const user = userData ? JSON.parse(userData) : null;

            if (token && user?.role === 'admin') {
                setAuthorized(true);
            } else {
                setAuthorized(false);
            }
        };

        checkRole();
    }, []);

    if (authorized === null) return null; // o un spinner de carga

    return authorized ? <Slot /> : <Redirect href="/_login" />;
}
