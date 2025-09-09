// import React, { useState } from "react";
// import {
//     View,
//     Text,
//     Button,
//     Image,
//     ActivityIndicator,
//     Alert,
//     StyleSheet,
// } from "react-native";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { API_URL } from "../../../constants/config";

// export default function QRGeneratorScreen() {
//     const [qrCode, setQrCode] = useState<string | null>(null);
//     const [loading, setLoading] = useState(false);

//     // 📌 Obtener token
//     const getToken = async () => {
//         return await AsyncStorage.getItem("token");
//     };

//     // 📌 Habilitar QR
//     const enableQR = async () => {
//         setLoading(true);
//         const token = await getToken();
//         if (!token) {
//             Alert.alert("Error", "No se encontró token de autenticación");
//             setLoading(false);
//             return;
//         }

//         try {
//             const res = await fetch(`${API_URL}/api/user/qr/enable/1`, {
//                 method: "POST",
//                 headers: {
//                     Authorization: `Bearer ${token}`,
//                 },
//             });

//             const data = await res.json();

//             if (res.ok) {
//                 setQrCode(data.qrCode);
//             } else {
//                 Alert.alert("Error", data.message || "No se pudo habilitar el QR");
//             }
//         } catch (err) {
//             console.error("Error enableQR:", err);
//             Alert.alert("Error", "No se pudo conectar al servidor");
//         } finally {
//             setLoading(false);
//         }
//     };

//     // 📌 Deshabilitar QR
//     const disableQR = async () => {
//         setLoading(true);
//         const token = await getToken();
//         if (!token) {
//             Alert.alert("Error", "No se encontró token de autenticación");
//             setLoading(false);
//             return;
//         }

//         try {
//             const res = await fetch(`${API_URL}/api/user/qr/disable/1`, {
//                 method: "POST",
//                 headers: {
//                     Authorization: `Bearer ${token}`,
//                 },
//             });

//             const data = await res.json();

//             if (res.ok) {
//                 setQrCode(null);
//                 Alert.alert("QR deshabilitado", "El QR ya no está disponible");
//             } else {
//                 Alert.alert("Error", data.message || "No se pudo deshabilitar el QR");
//             }
//         } catch (err) {
//             console.error("Error disableQR:", err);
//             Alert.alert("Error", "No se pudo conectar al servidor");
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <View style={styles.container}>
//             <Text style={styles.title}>Generador de QR</Text>

//             {loading && <ActivityIndicator size="large" color="blue" />}

//             {qrCode ? (
//                 <Image
//                     source={{ uri: qrCode }}
//                     style={{ width: 220, height: 220, margin: 20 }}
//                 />
//             ) : (
//                 <Text style={styles.noQR}>No hay QR activo</Text>
//             )}

//             <Button title="Habilitar QR" onPress={enableQR} color="green" />
//             <Button title="Deshabilitar QR" onPress={disableQR} color="red" />
//         </View>
//     );
// }

// const styles = StyleSheet.create({
//     container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
//     title: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
//     noQR: { marginVertical: 20, fontSize: 16, color: "#666" },
// });
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    Button,
    Image,
    ActivityIndicator,
    Alert,
    StyleSheet,
    FlatList,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../../../constants/config";

export default function QRGeneratorScreen() {
    const [courses, setCourses] = useState<any[]>([]);
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // 📌 Obtener token
    const getToken = async () => {
        return await AsyncStorage.getItem("token");
    };

    // 📌 Obtener cursos del profesor
    useEffect(() => {
        const fetchCourses = async () => {
            const token = await getToken();
            if (!token) return;

            try {
                const res = await fetch(`${API_URL}/api/user/courses`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (res.ok) {
                    setCourses(data);
                } else {
                    Alert.alert("Error", data.error || "No se pudieron obtener los cursos");
                }
            } catch (err) {
                console.error("Error fetch courses:", err);
                Alert.alert("Error", "No se pudo conectar al servidor");
            }
        };

        fetchCourses();
    }, []);

    // 📌 Habilitar QR
    const enableQR = async (courseId: number) => {
        setLoading(true);
        const token = await getToken();
        if (!token) {
            Alert.alert("Error", "No se encontró token de autenticación");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`${API_URL}/api/user/qr/enable/${courseId}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await res.json();

            if (res.ok) {
                setQrCode(data.qrCode);
            } else {
                Alert.alert("Error", data.message || "No se pudo habilitar el QR");
            }
        } catch (err) {
            console.error("Error enableQR:", err);
            Alert.alert("Error", "No se pudo conectar al servidor");
        } finally {
            setLoading(false);
        }
    };

    // 📌 Deshabilitar QR
    const disableQR = async (courseId: number) => {
        setLoading(true);
        const token = await getToken();
        if (!token) {
            Alert.alert("Error", "No se encontró token de autenticación");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`${API_URL}/api/user/qr/disable/${courseId}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await res.json();

            if (res.ok) {
                setQrCode(null);
                Alert.alert("QR deshabilitado", "El QR ya no está disponible");
            } else {
                Alert.alert("Error", data.message || "No se pudo deshabilitar el QR");
            }
        } catch (err) {
            console.error("Error disableQR:", err);
            Alert.alert("Error", "No se pudo conectar al servidor");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Mis Cursos</Text>

            {loading && <ActivityIndicator size="large" color="blue" />}

            <FlatList
                data={courses}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text style={styles.courseName}>{item.name}</Text>
                        <Button title="Generar QR" onPress={() => enableQR(item.id)} />
                        <Button
                            title="Deshabilitar QR"
                            onPress={() => disableQR(item.id)}
                            color="red"
                        />
                    </View>
                )}
            />

            {qrCode && (
                <Image
                    source={{ uri: qrCode }}
                    style={{ width: 220, height: 220, margin: 20 }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: "#fff" },
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 15, textAlign: "center" },
    card: {
        padding: 16,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
    },
    courseName: { fontSize: 18, marginBottom: 8 },
});
