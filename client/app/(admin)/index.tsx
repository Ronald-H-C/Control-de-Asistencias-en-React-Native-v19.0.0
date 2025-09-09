import React from 'react';
import { View, Text, Button, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { logout } from '../../utils/logout';

export default function AdminDashboard() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Panel de Administración</Text>

            <Pressable style={styles.card} onPress={() => router.push('/(admin)/users')}>
                <Text style={styles.cardTitle}>👥 Administrar Usuarios</Text>
                <Text style={styles.cardDesc}>Ver, editar o eliminar usuarios</Text>
            </Pressable>

            <Pressable style={styles.card} onPress={() => router.push('/(admin)/cursos')}>
                <Text style={styles.cardTitle}>📚 Gestionar Cursos</Text>
                <Text style={styles.cardDesc}>Crear y asignar profesores a cursos</Text>
            </Pressable>

            <Pressable style={styles.card} onPress={() => router.push('/(admin)/course_students')}>
                <Text style={styles.cardTitle}>📝 Asignar Alumnos</Text>
                <Text style={styles.cardDesc}>Asignar estudiantes a cursos</Text>
            </Pressable>

            <Pressable style={styles.card} onPress={() => router.push('/(admin)/reports_assistance')}>
                <Text style={styles.cardTitle}>📊 Reportes de Asistencia</Text>
                <Text style={styles.cardDesc}>Consultar y exportar reportes</Text>
            </Pressable>

            <Button title="Cerrar Sesión" onPress={logout} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 24, marginBottom: 20, fontWeight: 'bold' },
    card: {
        width: '100%',
        padding: 20,
        backgroundColor: '#f5f5f5',
        borderRadius: 12,
        marginBottom: 20,
        elevation: 3,
    },
    cardTitle: { fontSize: 18, fontWeight: '600' },
    cardDesc: { fontSize: 14, color: '#666', marginTop: 4 },
});
