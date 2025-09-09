import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../../constants/config';
import { useRouter } from 'expo-router';

type User = {
    id: number;
    name: string;
    email: string;
    role: string;
    state: number;
};

export default function AdminUsuariosEliminados() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    const router = useRouter();

    useEffect(() => {
        fetchDeletedUsers();
    }, []);

    const getToken = async () => await AsyncStorage.getItem('token');

    const fetchDeletedUsers = async () => {
        const token = await getToken();
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/users/deleted`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setUsers(data);
            else Alert.alert('Error', data.error || 'No se pudo cargar usuarios eliminados');
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Error de red');
        } finally {
            setLoading(false);
        }
    };

    const restoreUser = async (id: number) => {
        const token = await getToken();
        if (!token) return;

        try {
            const res = await fetch(`${API_URL}/api/users/${id}/activate`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ state: 1 }),
            });
            const data = await res.json();
            console.log('Restore response:', res.status, data);

            if (res.ok) {
                Alert.alert('Usuario reactivado');
                fetchDeletedUsers(); // 🔹 refresca la lista
            } else {
                Alert.alert('Error', data.error || 'No se pudo reactivar usuario');
            }
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Error de red');
        }
    };


    if (loading) return <View style={styles.container}><Text>Cargando usuarios eliminados...</Text></View>;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Usuarios Eliminados</Text>
            <Button title="Volver" onPress={() => router.push('/(admin)/users')} />

            <FlatList
                data={users}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text>{item.name} ({item.role})</Text>
                        <Text>{item.email}</Text>
                        <View style={{ marginTop: 5 }}>
                            <Button title="Reactivar" color="green" onPress={() => restoreUser(item.id)} />
                        </View>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 24, marginBottom: 10 },
    card: { padding: 15, marginBottom: 10, backgroundColor: '#f5f5f5', borderRadius: 8 },
});
