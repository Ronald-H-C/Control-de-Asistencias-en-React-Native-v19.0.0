import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../../constants/config';
import { useLocalSearchParams, useRouter } from 'expo-router';

type Student = {
    id: number;
    name: string;
    firstLastName: string;
    secondLastName: string;
    email: string;
    deleted_at: string;
};

export default function DeletedAssignments() {
    const { courseId } = useLocalSearchParams();
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const getToken = async () => await AsyncStorage.getItem('token');

    const fetchDeletedStudents = async () => {
        const token = await getToken();
        if (!token || !courseId) return;
        try {
            const res = await fetch(`${API_URL}/api/course-students/${courseId}/deleted`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setStudents(data);
            else Alert.alert('Error', data.error || 'No se pudo obtener alumnos eliminados');
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const restoreStudent = async (id: number) => {
        const token = await getToken();
        if (!token || !courseId) return;
        try {
            const res = await fetch(`${API_URL}/api/course-students/${courseId}/${id}/restore`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert('Alumno restaurado');
                fetchDeletedStudents();
            } else {
                Alert.alert('Error', data.error || 'No se pudo restaurar alumno');
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchDeletedStudents();
    }, [courseId]);

    if (loading) return <View style={styles.container}><Text>Cargando alumnos eliminados...</Text></View>;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Alumnos Eliminados</Text>
            <Button title="Volver" onPress={() => router.back()} />
            <FlatList
                data={students}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text>{item.name} {item.firstLastName} {item.secondLastName}</Text>
                        <Text>{item.email}</Text>
                        <Text>Eliminado en: {new Date(item.deleted_at).toLocaleString()}</Text>
                        <Button title="Restaurar" onPress={() => restoreStudent(item.id)} />
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
    card: { padding: 15, marginBottom: 10, backgroundColor: '#f5f5f5', borderRadius: 8 },
});
