import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Alert, StyleSheet, Pressable, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../../constants/config';
import { logout } from '../../../utils/logout';
import { useRouter } from 'expo-router';

type User = {
    id: number;
    name: string;
    email: string;
    role: string;
};

export default function AdminUsuarios() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<'admin' | 'user' | 'alum'>('user');

    const router = useRouter();

    useEffect(() => {
        fetchUsers();
    }, []);

    const getToken = async () => {
        const token = await AsyncStorage.getItem('token');
        return token;
    };

    const fetchUsers = async () => {
        const token = await getToken();
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/users`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setUsers(data);
            else Alert.alert('Error', data.error || 'No se pudo cargar usuarios');
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Error de red');
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (id: number) => {
        const token = await getToken();
        if (!token) return;

        try {
            const res = await fetch(`${API_URL}/api/users/${id}/deactivate`, { // 🔹 ruta PUT
                method: 'PUT', // 🔹 método PUT, no DELETE
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ state: 0 }), // 🔹 opcional, si tu backend permite pasar el nuevo estado
            });

            const data = await res.json();
            if (res.ok) {
                Alert.alert('Usuario desactivado');
                fetchUsers(); // 🔹 refresca la lista
            } else {
                Alert.alert('Error', data.error || 'No se pudo desactivar usuario');
            }
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Error de red');
        }
    };


    const startEditUser = (user: User) => {
        setEditingUser(user);
        setName(user.name);
        setEmail(user.email);
        setRole(user.role as 'admin' | 'user' | 'alum');
    };

    const updateUser = async () => {
        if (!editingUser) return;
        const token = await getToken();
        if (!token) return;

        try {
            const res = await fetch(`${API_URL}/api/users/${editingUser.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ name, email, role }),
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert('Usuario actualizado');
                setEditingUser(null);
                fetchUsers();
            } else {
                Alert.alert('Error', data.error || 'No se pudo actualizar usuario');
            }
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Error de red');
        }
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <Text>Cargando usuarios...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Usuarios</Text>
            <Button title="Usuarios Eliminados" onPress={() => router.push('/(admin)/users/usuariosEliminados')} />
            <Button title="Volver al Panel de control" onPress={() => router.push('/(admin)')} />
            {editingUser && (
                <View style={styles.editContainer}>
                    <Text>Editando: {editingUser.name}</Text>
                    <TextInput placeholder="Nombre" value={name} onChangeText={setName} style={styles.input} />
                    <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} />
                    <TextInput placeholder="Rol" value={role} onChangeText={(v) => setRole(v as any)} style={styles.input} />
                    <Button title="Actualizar Usuario" onPress={updateUser} />
                    <Button title="Cancelar" color="red" onPress={() => setEditingUser(null)} />
                </View>
            )}

            <FlatList
                data={users}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text>{item.name} ({item.role})</Text>
                        <Text>{item.email}</Text>
                        <View style={{ flexDirection: 'row', gap: 10, marginTop: 5 }}>
                            <Button title="Editar" onPress={() => startEditUser(item)} />
                            <Button title="Eliminar" color="red" onPress={() => deleteUser(item.id)} />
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
    editContainer: { padding: 15, backgroundColor: '#e0f7fa', borderRadius: 8, marginBottom: 15 },
    input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 8, marginVertical: 5 },
});
