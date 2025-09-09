import React, { useEffect, useState, useCallback } from "react";
import {
    View,
    Text,
    Button,
    TextInput,
    FlatList,
    Alert,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../../../constants/config";

type Course = {
    id: number;
    name: string;
    description: string;
};

export default function CoursesScreen() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [newCourseName, setNewCourseName] = useState("");
    const [newCourseDescription, setNewCourseDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);

    const getToken = async () => {
        return await AsyncStorage.getItem("token");
    };

    // 📌 Obtener cursos
    const fetchCourses = useCallback(async () => {
        setLoading(true);
        const token = await getToken();
        if (!token) {
            setLoading(false);
            return;
        }
        try {
            const res = await fetch(`${API_URL}/api/user/courses`, {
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

    // 📌 Crear o actualizar curso
    const saveCourse = async () => {
        if (!newCourseName.trim()) {
            Alert.alert("Nombre requerido", "Debes ingresar el nombre del curso");
            return;
        }
        const token = await getToken();
        if (!token) return;

        try {
            if (editingCourse) {
                // actualizar curso
                const res = await fetch(`${API_URL}/api/user/courses/${editingCourse.id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        name: newCourseName.trim(),
                        description: newCourseDescription.trim(),
                    }),
                });
                const data = await res.json();
                if (res.ok) {
                    Alert.alert("Curso actualizado", "El curso se actualizó correctamente");
                    setEditingCourse(null);
                    setNewCourseName("");
                    setNewCourseDescription("");
                    fetchCourses();
                } else {
                    Alert.alert("Error", data.message || "No se pudo actualizar el curso");
                }
            } else {
                // crear curso
                const res = await fetch(`${API_URL}/api/user/courses`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        name: newCourseName.trim(),
                        description: newCourseDescription.trim(),
                    }),
                });
                const data = await res.json();
                if (res.ok) {
                    Alert.alert("Curso creado", "El curso se creó correctamente");
                    setNewCourseName("");
                    setNewCourseDescription("");
                    fetchCourses();
                } else {
                    Alert.alert("Error", data.message || "No se pudo crear el curso");
                }
            }
        } catch (err) {
            console.error("Error saveCourse:", err);
            Alert.alert("Error", "No se pudo conectar al servidor");
        }
    };

    // 📌 Preparar edición
    const startEdit = (course: Course) => {
        setEditingCourse(course);
        setNewCourseName(course.name);
        setNewCourseDescription(course.description);
    };

    // 📌 Eliminar curso
    const deleteCourse = async (id: number) => {
        const token = await getToken();
        if (!token) return;

        Alert.alert("Confirmar", "¿Seguro que deseas eliminar este curso?", [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Eliminar",
                style: "destructive",
                onPress: async () => {
                    try {
                        const res = await fetch(`${API_URL}/api/user/courses/${id}`, {
                            method: "DELETE",
                            headers: { Authorization: `Bearer ${token}` },
                        });
                        const data = await res.json();
                        if (res.ok) {
                            Alert.alert("Curso eliminado", "El curso se eliminó correctamente");
                            fetchCourses();
                        } else {
                            Alert.alert("Error", data.message || "No se pudo eliminar el curso");
                        }
                    } catch (err) {
                        console.error("Error deleteCourse:", err);
                        Alert.alert("Error", "No se pudo conectar al servidor");
                    }
                },
            },
        ]);
    };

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
                        <View style={styles.card}>
                            <Text style={styles.courseName}>{item.name}</Text>
                            <Text style={styles.courseDesc}>{item.description}</Text>

                            <View style={styles.actions}>
                                <TouchableOpacity
                                    style={styles.editButton}
                                    onPress={() => startEdit(item)}
                                >
                                    <Text style={styles.buttonText}>Editar</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.deleteButton}
                                    onPress={() => deleteCourse(item.id)}
                                >
                                    <Text style={styles.buttonText}>Eliminar</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                    ListEmptyComponent={<Text>No tienes cursos creados.</Text>}
                />
            )}

            <Text style={styles.subtitle}>
                {editingCourse ? "Editar curso" : "Crear nuevo curso"}
            </Text>
            <TextInput
                placeholder="Nombre del curso"
                value={newCourseName}
                onChangeText={setNewCourseName}
                style={styles.input}
            />
            <TextInput
                placeholder="Descripción"
                value={newCourseDescription}
                onChangeText={setNewCourseDescription}
                style={styles.input}
            />
            <Button
                title={editingCourse ? "Actualizar Curso" : "Crear Curso"}
                onPress={saveCourse}
            />
            {editingCourse && (
                <Button
                    title="Cancelar edición"
                    onPress={() => {
                        setEditingCourse(null);
                        setNewCourseName("");
                        setNewCourseDescription("");
                    }}
                    color="gray"
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: "#fff" },
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
    subtitle: { fontSize: 18, fontWeight: "600", marginTop: 20, marginBottom: 10 },
    card: {
        padding: 15,
        backgroundColor: "#f5f5f5",
        borderRadius: 8,
        marginBottom: 10,
    },
    courseName: { fontSize: 16, fontWeight: "600" },
    courseDesc: { fontSize: 14, color: "#555", marginTop: 4 },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 10,
        borderRadius: 5,
        marginBottom: 10,
    },
    actions: {
        flexDirection: "row",
        marginTop: 10,
        justifyContent: "space-between",
    },
    editButton: {
        backgroundColor: "orange",
        padding: 8,
        borderRadius: 5,
    },
    deleteButton: {
        backgroundColor: "red",
        padding: 8,
        borderRadius: 5,
    },
    buttonText: { color: "#fff", fontWeight: "bold" },
});
