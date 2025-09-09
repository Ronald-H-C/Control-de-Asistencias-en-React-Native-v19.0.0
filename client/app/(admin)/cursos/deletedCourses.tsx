import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../../constants/config';
import { useRouter } from 'expo-router';

type Course = {
    id: number;
    name: string;
    description: string;
    teacher_name: string;
    deleted_at: string;
};

export default function DeletedCourses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const getToken = async () => await AsyncStorage.getItem('token');

    const fetchDeletedCourses = async () => {
        const token = await getToken();
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/courses/deleted`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setCourses(data);
            else Alert.alert('Error', data.error || 'No se pudieron cargar cursos eliminados');
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const restoreCourse = async (id: number) => {
        const token = await getToken();
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/courses/${id}/restore`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert('Curso restaurado');
                fetchDeletedCourses();
            } else {
                Alert.alert('Error', data.error || 'No se pudo restaurar curso');
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchDeletedCourses();
    }, []);

    if (loading) return <View style={styles.container}><Text>Cargando cursos eliminados...</Text></View>;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Cursos Eliminados</Text>
            <Button title="Volver a cursos activos" onPress={() => router.push('/(admin)/cursos')} />
            <FlatList
                data={courses}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text>{item.name} - Prof: {item.teacher_name}</Text>
                        <Text>Eliminado en: {new Date(item.deleted_at).toLocaleString()}</Text>
                        <Button title="Restaurar" onPress={() => restoreCourse(item.id)} />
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
