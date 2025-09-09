import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, ScrollView } from 'react-native';
import { API_URL } from '../constants/config';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useGoogleAuth } from '../auth/google';

export default function RegisterScreen() {
    const [form, setForm] = useState({
        name: '',
        firstLastName: '',
        secondLastName: '',
        username: '',
        email: '',
        password: '',
    });

    const router = useRouter();
    const { request, response, promptAsync } = useGoogleAuth();

    useEffect(() => {
        AsyncStorage.getItem('token').then((token) => {
            if (token) router.replace('/');
        });
    }, [router]);

    useEffect(() => {
        if (response?.type === 'success') {
            const idToken = response.params?.id_token;
            if (idToken) {
                handleGoogleRegister(idToken);
            }
        }
    }, [response]);

    const handleChange = (field: string, value: string) => {
        setForm({ ...form, [field]: value });
    };

    const handleRegister = async () => {
        try {
            const response = await fetch(`${API_URL}/api/users/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });

            const data = await response.json();
            if (response.ok) {
                Alert.alert('✅ Registro exitoso', data.message);
                router.replace('/_login');
            } else {
                Alert.alert('❌ Error', data.error || 'Registro fallido');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('❌ Error de red');
        }
    };

    const handleGoogleRegister = async (googleToken: string) => {
        try {
            const response = await fetch(`${API_URL}/api/users/google-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idToken: googleToken }),
            });

            const data = await response.json();
            if (response.ok) {
                await AsyncStorage.setItem('token', data.token);
                Alert.alert('✅ Registro exitoso con Google', `Hola ${data.user.name}`);
                router.replace('/');
            } else {
                Alert.alert('❌ Error', data.error || 'Registro con Google fallido');
            }
        } catch (error) {
            console.error('Google register error:', error);
            Alert.alert('❌ Error de red');
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Registro</Text>
            {['name', 'firstLastName', 'secondLastName', 'username', 'email', 'password'].map((field) => (
                <TextInput
                    key={field}
                    placeholder={field}
                    secureTextEntry={field === 'password'}
                    style={styles.input}
                    onChangeText={(value) => handleChange(field, value)}
                    autoCapitalize="none"
                />
            ))}
            <Button title="Registrarse" onPress={handleRegister} />

            <View style={{ marginVertical: 10 }}>
                <Button title="Registrarse con Google" onPress={() => promptAsync()} disabled={!request} />
            </View>

            <Text style={styles.link} onPress={() => router.push('/_login')}>
                ¿Ya tienes cuenta? Inicia sesión
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, flexGrow: 1, justifyContent: 'center', backgroundColor: '#fff' },
    title: { fontSize: 24, marginBottom: 20, textAlign: 'center' },
    input: { borderWidth: 1, padding: 10, marginVertical: 5, borderRadius: 5 },
    link: { color: 'blue', marginTop: 10, textAlign: 'center', textDecorationLine: 'underline' },
});
