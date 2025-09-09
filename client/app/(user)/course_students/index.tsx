import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Button, Alert, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../../../constants/config";

type Student = {
    id: number;
    name: string;
    firstLastName: string;
    secondLastName: string;
};

type Course = {
    id: number;
    name: string;
    description: string;
};

export default function CourseStudentsScreen() {
    const [courseId, setCourseId] = useState<string>("");
    const [courses, setCourses] = useState<Course[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [availableStudents, setAvailableStudents] = useState<Student[]>([]);
    const [studentId, setStudentId] = useState<string>("");

    const getToken = async () => await AsyncStorage.getItem("token");

    // 🔹 Obtener cursos del profesor
    const fetchCourses = async () => {
        const token = await getToken();
        if (!token) return;
        try {
            const res = await fetch(`${API_URL}/api/user/courses`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setCourses(data);
            else Alert.alert("Error", data.message || "No se pudo obtener cursos");
        } catch (err) {
            console.error("fetchCourses:", err);
        }
    };

    // 🔹 Obtener alumnos asignados a un curso
    const fetchStudents = async () => {
        const token = await getToken();
        if (!token || !courseId) return;
        try {
            const res = await fetch(`${API_URL}/api/user/course-students/${courseId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setStudents(data);
            else Alert.alert("Error", data.message || "No se pudo obtener alumnos");
        } catch (err) {
            console.error("fetchStudents:", err);
        }
    };

    // 🔹 Obtener alumnos disponibles para asignar
    const fetchAvailableStudents = async () => {
        const token = await getToken();
        if (!token || !courseId) return;
        try {
            const res = await fetch(`${API_URL}/api/user/course-students/available/${courseId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setAvailableStudents(data);
            else Alert.alert("Error", data.message || "No se pudo obtener alumnos disponibles");
        } catch (err) {
            console.error("fetchAvailableStudents:", err);
        }
    };

    // 🔹 Asignar alumno
    const assignStudent = async () => {
        const token = await getToken();
        if (!token || !courseId || !studentId) {
            Alert.alert("Selecciona curso y alumno");
            return;
        }
        try {
            const res = await fetch(`${API_URL}/api/user/course-students/${courseId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ student_id: studentId }),
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert("Alumno asignado correctamente");
                setStudentId("");
                fetchStudents();
                fetchAvailableStudents();
            } else {
                Alert.alert("Error", data.message || "No se pudo asignar alumno");
            }
        } catch (err) {
            console.error("assignStudent:", err);
        }
    };

    // 🔹 Remover alumno
    const removeStudent = async (id: number) => {
        const token = await getToken();
        if (!token || !courseId) return;
        try {
            const res = await fetch(`${API_URL}/api/user/course-students/${courseId}/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                Alert.alert("Alumno removido");
                fetchStudents();
                fetchAvailableStudents();
            } else {
                Alert.alert("Error", data.message || "No se pudo remover alumno");
            }
        } catch (err) {
            console.error("removeStudent:", err);
        }
    };

    // 🔹 Efectos
    useEffect(() => {
        fetchCourses();
    }, []);

    useEffect(() => {
        if (courseId) {
            setStudentId("");
            fetchStudents();
            fetchAvailableStudents();
        } else {
            setStudents([]);
            setAvailableStudents([]);
        }
    }, [courseId]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Asignar Alumnos a Curso</Text>

            {/* Selector de cursos */}
            <View style={styles.inputBox}>
                <Text style={styles.label}>Seleccionar Curso:</Text>
                <Picker
                    selectedValue={courseId}
                    style={styles.picker}
                    onValueChange={(value) => setCourseId(String(value))}
                >
                    <Picker.Item label="Selecciona curso..." value="" />
                    {courses.map((course) => (
                        <Picker.Item key={course.id} label={course.name} value={String(course.id)} />
                    ))}
                </Picker>
            </View>

            {/* Selector de alumnos disponibles */}
            {courseId ? (
                <View style={styles.inputBox}>
                    <Text style={styles.label}>Seleccionar Alumno:</Text>
                    <Picker
                        selectedValue={studentId}
                        style={styles.picker}
                        onValueChange={(value) => setStudentId(String(value))}
                        enabled={availableStudents.length > 0}
                    >
                        <Picker.Item label="Selecciona alumno..." value="" />
                        {availableStudents.map((student) => (
                            <Picker.Item
                                key={student.id}
                                label={`${student.name} ${student.firstLastName} ${student.secondLastName}`}
                                value={String(student.id)}
                            />
                        ))}
                    </Picker>
                </View>
            ) : null}

            <Button
                title="Asignar Alumno"
                onPress={assignStudent}
                disabled={!courseId || !studentId}
            />

            {/* Lista de alumnos asignados */}
            <FlatList
                data={students}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text>
                            {item.name} {item.firstLastName} {item.secondLastName}
                        </Text>
                        <Button title="Remover" color="red" onPress={() => removeStudent(item.id)} />
                    </View>
                )}
                ListEmptyComponent={
                    courseId ? (
                        <Text>No hay alumnos asignados a este curso.</Text>
                    ) : (
                        <Text>Selecciona un curso.</Text>
                    )
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: "#fff" },
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
    inputBox: { marginBottom: 15 },
    label: { fontSize: 16, marginBottom: 5 },
    picker: { height: 50 },
    card: {
        padding: 15,
        marginBottom: 10,
        backgroundColor: "#f5f5f5",
        borderRadius: 8,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
});
