// client/app/(user)/index.tsx
import React from 'react';
import { View, Text, Button, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { logout } from '../../utils/logout';

export default function UserDashboard() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Panel de Usuario: Profesor</Text>

            <Pressable style={styles.card} onPress={() => router.push('/(user)/courses')}>
                <Text style={styles.cardTitle}>📚 Mis Cursos</Text>
                <Text style={styles.cardDesc}>Ver, crear o actualizar los cursos que gestionas</Text>
            </Pressable>

            <Pressable style={styles.card} onPress={() => router.push('/(user)/course_students')}>
                <Text style={styles.cardTitle}>📝 Asignación de Alumnos</Text>
                <Text style={styles.cardDesc}>Agregar estudiantes a tus cursos</Text>
            </Pressable>
            <Pressable style={styles.card} onPress={() => router.push('/(user)/reports_assistance')}>
                <Text style={styles.cardTitle}>👤 Reporte de Asistencias</Text>
                <Text style={styles.cardDesc}>Ver Lista de Asistencias Por curso</Text>
            </Pressable>
            <Pressable style={styles.card} onPress={() => router.push('/(user)/qr_generator')}>
                <Text style={styles.cardTitle}>👤 Generar QR de Asistencia</Text>
                <Text style={styles.cardDesc}>Generar QR por cursos</Text>
            </Pressable>

            <Pressable style={styles.card} onPress={() => router.push('/(user)/profile')}>
                <Text style={styles.cardTitle}>👤 Perfil</Text>
                <Text style={styles.cardDesc}>Ver y actualizar tus datos personales y contraseña</Text>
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
