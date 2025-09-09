// import React, { useState, useEffect } from 'react';
// import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
// import { API_URL } from '../constants/config';
// import { useRouter } from 'expo-router';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useGoogleAuth } from '../auth/google';

// export default function LoginScreen() {
//     const [email, setEmail] = useState('');
//     const [password, setPassword] = useState('');
//     const router = useRouter();

//     const { request, response, promptAsync } = useGoogleAuth();

//     useEffect(() => {
//         AsyncStorage.getItem('token').then((token) => {
//             if (token) router.replace('/');
//         });
//     }, [router]);

//     useEffect(() => {
//         if (response?.type === 'success') {
//             const idToken = response.params?.id_token;
//             console.log('🧾 ID Token de Google:', idToken); // 👈 Añade esto

//             if (idToken) {
//                 handleGoogleLogin(idToken);
//             }
//         }
//     }, [response]);


//     const handleLogin = async () => {
//         try {
//             const response = await fetch(`${API_URL}/api/users/login`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ email, password }),
//             });

//             const data = await response.json();
//             if (response.ok) {

//                 await AsyncStorage.setItem('token', data.token);
//                 Alert.alert('✅ Bienvenido', `Hola ${data.user.name}`);

//                 // 🔁 Redirección por rol
//                 switch (data.user.role) {
//                     case 'admin':
//                         router.replace({ pathname: '/(admin)' });
//                         break;
//                     case 'user':
//                         router.replace({ pathname: '/(user)' });
//                         break;
//                     case 'alum':
//                     default:
//                         router.replace({ pathname: '/(alum)' });
//                         break;
//                 }

//             } else {
//                 Alert.alert('❌ Error', data.error || 'Login fallido');
//             }
//         } catch (error) {
//             console.error(error);
//             Alert.alert('❌ Error de red');
//         }
//     };

//     const handleGoogleLogin = async (googleToken: string) => {
//         try {
//             const response = await fetch(`${API_URL}/api/users/google-login`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify({ idToken: googleToken }), // ✅ cambio aquí
//             });

//             const data = await response.json();
//             console.log('🟢 Respuesta del login con Google:', data);

//             if (response.ok) {
//                 await AsyncStorage.setItem('token', data.token);
//                 Alert.alert('✅ Bienvenido', `Hola ${data.user.name}`);
//                 router.replace('/');
//             } else {
//                 Alert.alert('❌ Error', data.error || 'Login con Google fallido');
//             }
//         } catch (error) {
//             console.error('Google login error:', error);
//             Alert.alert('❌ Error de red');
//         }
//     };


//     return (
//         <View style={styles.container}>
//             <Text style={styles.title}>Iniciar Sesión</Text>
//             <TextInput
//                 placeholder="Correo electrónico"
//                 value={email}
//                 onChangeText={setEmail}
//                 style={styles.input}
//                 keyboardType="email-address"
//                 autoCapitalize="none"
//             />
//             <TextInput
//                 placeholder="Contraseña"
//                 value={password}
//                 onChangeText={setPassword}
//                 secureTextEntry
//                 style={styles.input}
//             />
//             <Button title="Ingresar" onPress={handleLogin} />
//             <View style={{ marginTop: 10 }}>
//                 <Button
//                     title="Iniciar sesión con Google"
//                     onPress={() => promptAsync()}
//                     disabled={!request}
//                 />
//             </View>
//             <Text style={styles.link} onPress={() => router.push('/_register')}>
//                 ¿No tienes cuenta? Regístrate
//             </Text>
//         </View>
//     );
// }

// const styles = StyleSheet.create({
//     container: { padding: 20, flex: 1, justifyContent: 'center', backgroundColor: '#fff' },
//     title: { fontSize: 24, marginBottom: 20, textAlign: 'center' },
//     input: { borderWidth: 1, padding: 10, marginVertical: 5, borderRadius: 5 },
//     link: { color: 'blue', marginTop: 10, textAlign: 'center', textDecorationLine: 'underline' },
// });

import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import { API_URL } from '../constants/config';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useGoogleAuth } from '../auth/google';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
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
            console.log('🧾 ID Token de Google:', idToken);
            if (idToken) {
                handleGoogleLogin(idToken);
            }
        }
    }, [response]);

    const handleLogin = async () => {
        try {
            const res = await fetch(`${API_URL}/api/users/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();
            if (res.ok) {
                await AsyncStorage.setItem('token', data.token);
                await AsyncStorage.setItem('user', JSON.stringify(data.user));
                Alert.alert('✅ Bienvenido', `Hola ${data.user.name}`);

                // Redirección según rol
                switch (data.user.role) {
                    case 'admin':
                        router.replace({ pathname: '/(admin)' });
                        break;
                    case 'user':
                        router.replace({ pathname: '/(user)' });
                        break;
                    case 'alum':
                    default:
                        router.replace({ pathname: '/(alum)' });
                        break;
                }
            } else {
                Alert.alert('❌ Error', data.error || 'Login fallido');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('❌ Error de red');
        }
    };

    const handleGoogleLogin = async (googleToken: string) => {
        try {
            const res = await fetch(`${API_URL}/api/users/google-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idToken: googleToken }),
            });

            const data = await res.json();
            console.log('🟢 Respuesta del login con Google:', data);

            if (res.ok) {
                await AsyncStorage.setItem('token', data.token);
                await AsyncStorage.setItem('user', JSON.stringify(data.user));
                Alert.alert('✅ Bienvenido', `Hola ${data.user.name}`);
                router.replace('/');
            } else {
                Alert.alert('❌ Error', data.error || 'Login con Google fallido');
            }
        } catch (error) {
            console.error('Google login error:', error);
            Alert.alert('❌ Error de red');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Iniciar Sesión</Text>
            <TextInput
                placeholder="Correo electrónico"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <TextInput
                placeholder="Contraseña"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                style={styles.input}
            />
            <Button title="Ingresar" onPress={handleLogin} />
            <View style={{ marginTop: 10 }}>
                <Button
                    title="Iniciar sesión con Google"
                    onPress={() => promptAsync()}
                    disabled={!request}
                />
            </View>
            <Text style={styles.link} onPress={() => router.push('/_register')}>
                ¿No tienes cuenta? Regístrate
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, flex: 1, justifyContent: 'center', backgroundColor: '#fff' },
    title: { fontSize: 24, marginBottom: 20, textAlign: 'center' },
    input: { borderWidth: 1, padding: 10, marginVertical: 5, borderRadius: 5 },
    link: { color: 'blue', marginTop: 10, textAlign: 'center', textDecorationLine: 'underline' },
});
