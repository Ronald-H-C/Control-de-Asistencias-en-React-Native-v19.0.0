import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    Alert,
    ScrollView,
    Button,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { API_URL } from "../../../constants/config";
import { Platform } from "react-native";
type StudentReport = {
    student_id: number;
    student_name: string;
    presents: number;
    absents: number;
    lates: number;
    total_classes: number;
};

export default function CourseReportScreen() {
    const { courseId } = useLocalSearchParams();
    const [students, setStudents] = useState<StudentReport[]>([]);
    const [loading, setLoading] = useState(false);

    const getToken = async () => {
        return await AsyncStorage.getItem("token");
    };

    const fetchReport = async () => {
        setLoading(true);
        const token = await getToken();
        if (!token) return;

        try {
            const res = await fetch(`${API_URL}/api/user/reports-assistance/${courseId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok && Array.isArray(data)) {
                setStudents(data);
            } else {
                Alert.alert("Error", data.message || "No se pudo cargar el reporte");
            }
        } catch (err) {
            console.error("Error fetchReport:", err);
            Alert.alert("Error", "No se pudo conectar al servidor");
        } finally {
            setLoading(false);
        }
    };



    const downloadExcel = async () => {
        const token = await getToken();
        if (!token) return;

        try {
            const url = `${API_URL}/api/user/reports-assistance/${courseId}/export`;

            if (Platform.OS === "web") {
                // ✅ Para web: usar fetch + link invisible
                const res = await fetch(url, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!res.ok) {
                    Alert.alert("Error", "No se pudo generar el Excel");
                    return;
                }

                const blob = await res.blob();
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = `reporte_curso_${courseId}.xlsx`;
                document.body.appendChild(link);
                link.click();
                link.remove();
            } else {
                // ✅ Para iOS / Android
                const uri = FileSystem.cacheDirectory + `reporte_curso_${courseId}.xlsx`;

                const res = await FileSystem.downloadAsync(url, uri, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (await Sharing.isAvailableAsync()) {
                    await Sharing.shareAsync(res.uri);
                } else {
                    Alert.alert("Descarga completada", `Archivo guardado en: ${res.uri}`);
                }
            }
        } catch (err) {
            console.error("Error downloadExcel:", err);
            Alert.alert("Error", "No se pudo descargar el Excel");
        }
    };


    useEffect(() => {
        fetchReport();
    }, [courseId]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>📊 Reporte del curso</Text>

            {loading ? (
                <ActivityIndicator size="large" color="blue" />
            ) : (
                <>
                    <ScrollView horizontal>
                        <View>
                            {/* Cabecera estilo Excel */}
                            <View style={[styles.row, styles.headerRow]}>
                                <Text style={[styles.cell, styles.headerCell, { width: 50 }]}>
                                    #
                                </Text>
                                <Text style={[styles.cell, styles.headerCell, { width: 150 }]}>
                                    Estudiante
                                </Text>
                                <Text style={[styles.cell, styles.headerCell]}>✔ Asistencias</Text>
                                <Text style={[styles.cell, styles.headerCell]}>❌ Ausencias</Text>
                                <Text style={[styles.cell, styles.headerCell]}>⏰ Tardanzas</Text>
                                <Text style={[styles.cell, styles.headerCell]}>📅 Total</Text>
                            </View>

                            {/* Filas con los estudiantes */}
                            {students.map((item, index) => (
                                <View key={item.student_id} style={styles.row}>
                                    <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
                                    <Text style={[styles.cell, { width: 150 }]}>
                                        {item.student_name}
                                    </Text>
                                    <Text style={styles.cell}>{item.presents}</Text>
                                    <Text style={styles.cell}>{item.absents}</Text>
                                    <Text style={styles.cell}>{item.lates}</Text>
                                    <Text style={styles.cell}>{item.total_classes}</Text>
                                </View>
                            ))}
                        </View>
                    </ScrollView>

                    <View style={{ marginTop: 20 }}>
                        <Button title="📥 Descargar Excel" onPress={downloadExcel} />
                    </View>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 10, backgroundColor: "#fff" },
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 15, textAlign: "center" },

    row: { flexDirection: "row", borderBottomWidth: 1, borderColor: "#ccc" },
    headerRow: { backgroundColor: "#f0f0f0" },
    cell: {
        flex: 1,
        padding: 8,
        textAlign: "center",
        borderRightWidth: 1,
        borderColor: "#ccc",
    },
    headerCell: {
        fontWeight: "bold",
        fontSize: 14,
    },
});
