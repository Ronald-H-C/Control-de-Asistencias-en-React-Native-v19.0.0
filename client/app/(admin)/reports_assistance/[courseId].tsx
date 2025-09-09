// app/(admin)/reports_assistance/[courseId].tsx
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TextInput, Button } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { API_URL } from '../../../constants/config';

type StudentRow = {
    student_id: number;
    name: string;
    firstLastName?: string;
    secondLastName?: string;
    report_id?: number | null;
    status?: 'present' | 'absent' | 'late' | null;
    date?: string | null;
    report_state?: number | null;
};

export default function ReportsAssistanceCourse() {
    const { courseId } = useLocalSearchParams() as { courseId?: string };
    const router = useRouter();
    const [students, setStudents] = useState<StudentRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [date, setDate] = useState<string>(() => {
        const d = new Date();
        return d.toISOString().slice(0, 10); // YYYY-MM-DD por defecto
    });

    const getToken = async () => await AsyncStorage.getItem('token');

    const fetchList = async () => {
        if (!courseId) return;
        const token = await getToken();
        if (!token) return;
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/reports-assistance/course/${courseId}?date=${date}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setStudents(data);
            } else {
                console.error('Error fetching attendance:', data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchList();
    }, [courseId, date]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Asistencia — Curso {courseId}</Text>

            <View style={{ marginBottom: 12 }}>
                <Text style={{ marginBottom: 6 }}>Fecha (YYYY-MM-DD)</Text>
                <TextInput value={date} onChangeText={setDate} style={styles.input} />
                <Button title="Refrescar" onPress={fetchList} />
            </View>

            {loading ? (
                <ActivityIndicator size="large" />
            ) : (
                <FlatList
                    data={students}
                    keyExtractor={(item) => String(item.student_id)}
                    renderItem={({ item }) => (
                        <View style={styles.row}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.name}>{item.name} {item.firstLastName || ''} {item.secondLastName || ''}</Text>
                                <Text style={styles.small}>ID: {item.student_id}</Text>
                                <Text style={styles.small}>Fecha registro: {item.date || '—'}</Text>
                            </View>
                            <View style={{ justifyContent: 'center', alignItems: 'flex-end' }}>
                                <Text style={[
                                    styles.status,
                                    item.status === 'present' ? { color: '#0a9d58' } :
                                        item.status === 'absent' ? { color: '#e23b3b' } : { color: '#e6a21a' }
                                ]}>
                                    {item.status || '—'}
                                </Text>
                            </View>
                        </View>
                    )}
                    ListEmptyComponent={<Text>No hay alumnos ni registros.</Text>}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#f7fafc' },
    title: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
    input: { borderWidth: 1, borderColor: '#ddd', padding: 8, borderRadius: 8, marginBottom: 6, backgroundColor: '#fff' },
    row: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center' },
    name: { fontSize: 16, fontWeight: '600' },
    small: { fontSize: 12, color: '#666' },
    status: { fontSize: 16, fontWeight: '700' },
});
