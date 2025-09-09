import React, { useEffect, useState } from "react";
import { View, Text, Button, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../../../constants/config";
import { BarCodeScanner } from "expo-barcode-scanner";

export default function CourseDetailScreen() {
    const { courseId } = useLocalSearchParams();
    const [loading, setLoading] = useState(true);
    const [qrEnabled, setQrEnabled] = useState(false);
    const [scanning, setScanning] = useState(false);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);

    useEffect(() => {
        (async () => {
            // pedir permiso de cámara
            const { status } = await BarCodeScanner.requestPermissionsAsync();
            setHasPermission(status === "granted");
        })();
    }, []);

    useEffect(() => {
        const checkQR = async () => {
            const token = await AsyncStorage.getItem("token");
            if (!token) return;
            try {
                const res = await fetch(`${API_URL}/api/alum/courses/${courseId}/qr`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (res.ok) {
                    setQrEnabled(data.qrEnabled); // backend devuelve si hay QR activo
                } else {
                    Alert.alert("Error", data.message || "No se pudo verificar QR");
                }
            } catch (err) {
                console.error("Error checkQR:", err);
                Alert.alert("Error", "No se pudo conectar al servidor");
            } finally {
                setLoading(false);
            }
        };
        checkQR();
    }, [courseId]);

    const handleBarCodeScanned = async ({ data }: { data: string }) => {
        setScanning(false);
        const token = await AsyncStorage.getItem("token");
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/alum/courses/${courseId}/attendance`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ qrData: data }),
            });
            const result = await res.json();
            if (res.ok) {
                Alert.alert("Asistencia registrada ✅", result.message);
            } else {
                Alert.alert("Error", result.message || "No se pudo registrar asistencia");
            }
        } catch (err) {
            console.error("Error attendance:", err);
            Alert.alert("Error", "No se pudo conectar al servidor");
        }
    };

    if (loading) return <ActivityIndicator size="large" color="blue" />;

    if (scanning && hasPermission) {
        return (
            <BarCodeScanner
                onBarCodeScanned={handleBarCodeScanned}
                style={{ flex: 1 }}
            />
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Detalle del Curso</Text>

            {qrEnabled ? (
                <Button title="Escanear QR de asistencia" onPress={() => setScanning(true)} />
            ) : (
                <Text style={styles.text}>El profesor no ha habilitado el QR todavía ⏳</Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", alignItems: "center" },
    title: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },
    text: { fontSize: 16, color: "gray" },
});
