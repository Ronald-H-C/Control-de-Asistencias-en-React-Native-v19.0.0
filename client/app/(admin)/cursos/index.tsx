import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Alert, StyleSheet, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../../constants/config';
import { useRouter } from 'expo-router';

type Course = {
    id: number;
    name: string;
    description: string;
    teacher_name: string;
    teacher_id?: number;
};

export default function AdminCursos() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [teacherId, setTeacherId] = useState('');
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);

    const router = useRouter();
    const getToken = async () => await AsyncStorage.getItem('token');

    const fetchCourses = async () => {
        const token = await getToken();
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/courses`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setCourses(data);
            else Alert.alert('Error', data.error || 'No se pudo cargar cursos');
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const createCourse = async () => {
        const token = await getToken();
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/courses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ name, description, teacher_id: teacherId }),
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert('Curso creado');
                setName('');
                setDescription('');
                setTeacherId('');
                fetchCourses();
            } else {
                Alert.alert('Error', data.error || 'No se pudo crear curso');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const startEditCourse = (course: Course) => {
        setEditingCourse(course);
        setName(course.name);
        setDescription(course.description);
        setTeacherId(course.teacher_id ? course.teacher_id.toString() : '');
    };

    const updateCourse = async () => {
        if (!editingCourse) return;
        const token = await getToken();
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/courses/${editingCourse.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ name, description, teacher_id: teacherId }),
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert('Curso actualizado');
                setEditingCourse(null);
                setName('');
                setDescription('');
                setTeacherId('');
                fetchCourses();
            } else {
                Alert.alert('Error', data.error || 'No se pudo actualizar curso');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const deleteCourse = async (id: number) => {
        const token = await getToken();
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/courses/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert('Curso eliminado (lógico)');
                fetchCourses();
            } else {
                Alert.alert('Error', data.error || 'No se pudo eliminar curso');
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    if (loading) return <View style={styles.container}><Text>Cargando cursos...</Text></View>;

    return (
        <View style={styles.container}>
            <Button
                title="Ver cursos eliminados"
                onPress={() => router.push('/(admin)/cursos/deletedCourses')}
            />
            <Button title="Volver al Panel de control" onPress={() => router.push('/(admin)')} />
            <Text style={styles.title}>Gestión de Cursos</Text>

            {/* Crear curso */}
            <TextInput placeholder="Nombre del curso" value={name} onChangeText={setName} style={styles.input} />
            <TextInput placeholder="Descripción" value={description} onChangeText={setDescription} style={styles.input} />
            <TextInput placeholder="ID Profesor" value={teacherId} onChangeText={setTeacherId} style={styles.input} />
            <Button title="Crear Curso" onPress={createCourse} />

            {/* Editar curso */}
            {editingCourse && (
                <View style={styles.editContainer}>
                    <Text>Editando curso: {editingCourse.name}</Text>
                    <TextInput placeholder="Nombre" value={name} onChangeText={setName} style={styles.input} />
                    <TextInput placeholder="Descripción" value={description} onChangeText={setDescription} style={styles.input} />
                    <TextInput placeholder="ID Profesor" value={teacherId} onChangeText={setTeacherId} style={styles.input} />
                    <Button title="Actualizar" onPress={updateCourse} />
                    <Button title="Cancelar" color="red" onPress={() => setEditingCourse(null)} />
                </View>
            )}

            {/* Lista de cursos */}
            <FlatList
                data={courses}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text>{item.name} - Prof: {item.teacher_name}</Text>
                        <Button title="Editar" onPress={() => startEditCourse(item)} />
                        <Button title="Eliminar" color="red" onPress={() => deleteCourse(item.id)} />
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 24, marginBottom: 10 },
    input: { borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 5, marginBottom: 10 },
    card: { padding: 15, marginBottom: 10, backgroundColor: '#f5f5f5', borderRadius: 8 },
    editContainer: { padding: 15, marginVertical: 15, backgroundColor: '#eef', borderRadius: 8 },
});
