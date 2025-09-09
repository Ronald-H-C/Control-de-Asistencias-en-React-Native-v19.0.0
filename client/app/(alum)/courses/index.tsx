import React, { useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    FlatList,
    Alert,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../../../constants/config";
import { useRouter } from "expo-router"; // 👈 para navegar

type CourseStudent = {
    id: number;
    course_id: number;
    course_name: string;
    description: string;
    teacher_name: string;
};

export default function CourseStudentsScreen() {
    const router = useRouter();
    const [courses, setCourses] = useState<CourseStudent[]>([]);
    const [loading, setLoading] = useState(false);

    const getToken = async () => {
        return await AsyncStorage.getItem("token");
    };

    // 📌 Obtener cursos en los que el alumno está inscrito
    const fetchCourses = useCallback(async () => {
        setLoading(true);
        const token = await getToken();
        if (!token) {
            setLoading(false);
            return;
        }
        try {
            const res = await fetch(`${API_URL}/api/alum/courses`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();

            if (res.ok && Array.isArray(data)) {
                setCourses(data);
            } else {
                Alert.alert("Error", data.message || "No se pudo cargar los cursos");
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
            <Text style={styles.title}>Mis Cursos</Text>

            {loading ? (
                <ActivityIndicator size="large" color="blue" />
            ) : (
                <FlatList
                    data={courses}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() =>
                                router.push({
                                    pathname: "/(alum)/courses/[courseId]",
                                    params: { courseId: item.course_id.toString() },
                                })
                            }// 👈 Corregido
                        >
                            <Text style={styles.courseName}>{item.course_name}</Text>
                            <Text style={styles.courseDesc}>{item.description}</Text>
                            <Text style={styles.teacherName}>
                                👨‍🏫 Profesor: {item.teacher_name}
                            </Text>
                        </TouchableOpacity>
                    )}
                    ListEmptyComponent={<Text>No estás inscrito en ningún curso.</Text>}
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
    courseDesc: { fontSize: 14, color: "#555", marginTop: 4 },
    teacherName: { fontSize: 14, color: "#333", marginTop: 6, fontStyle: "italic" },
});
