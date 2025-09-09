import React, { useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { API_URL } from "../../../constants/config";

type Course = {
    id: number;
    name: string;
    description: string;
};

export default function ReportsCoursesScreen() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const getToken = async () => {
        return await AsyncStorage.getItem("token");
    };

    const fetchCourses = useCallback(async () => {
        setLoading(true);
        const token = await getToken();
        if (!token) return;

        try {
            const res = await fetch(`${API_URL}/api/user/courses`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok && Array.isArray(data)) {
                setCourses(data);
            } else {
                Alert.alert("Error", data.message || "No se pudieron cargar los cursos");
            }
        } catch (err) {
            console.error("Error fetchCourses:", err);
            Alert.alert("Error", "No se pudo conectar al servidor");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Selecciona un curso</Text>

            {loading ? (
                <ActivityIndicator size="large" color="blue" />
            ) : (
                <FlatList
                    data={courses}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() => router.push(`/reports_assistance/${item.id}`)}
                        >
                            <Text style={styles.courseName}>{item.name}</Text>
                            <Text>{item.description}</Text>
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: "#fff" },
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
    card: {
        padding: 15,
        backgroundColor: "#f5f5f5",
        borderRadius: 8,
        marginBottom: 10,
    },
    courseName: { fontSize: 16, fontWeight: "600" },
});
