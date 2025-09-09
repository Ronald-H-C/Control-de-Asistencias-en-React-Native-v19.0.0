import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logout } from '../../utils/logout';
import { router } from 'expo-router';

export default function AlumDashboard() {
    const [name, setName] = useState('');

    useEffect(() => {
        AsyncStorage.getItem('user').then((userData) => {
            if (userData) {
                const user = JSON.parse(userData);
                setName(user.name || 'Alumno');
            }
        });
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Panel de Usuario: {name}</Text>

            <Pressable style={styles.card} onPress={() => router.push('/(alum)/courses')}>
                <Text style={styles.cardTitle}>📚 Mis Cursos</Text>
                <Text style={styles.cardDesc}>Ver los cursos a los que está inscrito</Text>
            </Pressable>

            <Pressable style={styles.card} onPress={() => router.push('/(alum)/profile')}>
                <Text style={styles.cardTitle}>👤 Perfil</Text>
                <Text style={styles.cardDesc}>Ver y actualizar tus datos personales y contraseña</Text>
            </Pressable>

            <Button title="Cerrar Sesión" onPress={logout} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff'
    },
    title: {
        fontSize: 24,
        marginBottom: 20,
        fontWeight: 'bold'
    },
    card: {
        width: '100%',
        padding: 20,
        backgroundColor: '#f5f5f5',
        borderRadius: 12,
        marginBottom: 20,
        elevation: 3,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600'
    },
    cardDesc: {
        fontSize: 14,
        color: '#666',
        marginTop: 4
    },
});