// app/(admin)/reports_assistance/index.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { API_URL } from '../../../constants/config';

type Course = {
    id: number;
    name: string;
    description?: string;
    teacher_id?: number;
    teacher_name?: string;
};

export default function ReportsAssistanceIndex() {
    const router = useRouter();
    const [courses, setCourses] = useState<Course[]>([]);
    const [userRole, setUserRole] = useState<string>('');
    const [loading, setLoading] = useState(true);

    const getToken = async () => await AsyncStorage.getItem('token');

    const fetchCourses = async () => {
        const token = await getToken();
        if (!token) {
            setLoading(false);
            return;
        }
        try {
            const res = await fetch(`${API_URL}/api/reports-assistance/courses/mine`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setCourses(Array.isArray(data.courses) ? data.courses : data);
                setUserRole(data.userRole || '');
            } else {
                console.error('Error fetch courses:', data);
                setCourses([]);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    const title = userRole === 'admin' ? 'Todos los cursos' : 'Mis cursos';

    const renderItem = ({ item }: { item: Course }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ pathname: '/(admin)/reports_assistance/[courseId]', params: { courseId: item.id } })}
        >
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardDesc}>{item.description || 'Sin descripción'}</Text>
            {userRole === 'admin' && item.teacher_name ? (
                <Text style={styles.teacher}>Profesor: {item.teacher_name}</Text>
            ) : null}
        </TouchableOpacity>
    );

    if (loading) return <View style={styles.container}><ActivityIndicator size="large" /></View>;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            <FlatList
                data={courses}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderItem}
                ListEmptyComponent={<Text>{userRole === 'admin' ? 'No hay cursos disponibles.' : 'No tienes cursos asignados.'}</Text>}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#f7fafc' },
    title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
    card: { backgroundColor: '#fff', padding: 14, borderRadius: 12, marginBottom: 10, elevation: 2 },
    cardTitle: { fontSize: 18, fontWeight: '700' },
    cardDesc: { fontSize: 14, color: '#666', marginTop: 6 },
    teacher: { marginTop: 8, fontSize: 13, color: '#444' },
});
