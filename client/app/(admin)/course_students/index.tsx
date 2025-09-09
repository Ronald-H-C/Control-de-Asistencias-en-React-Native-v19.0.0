// import React, { useEffect, useState } from 'react';
// import { View, Text, FlatList, Button, Alert, StyleSheet } from 'react-native';
// import { Picker } from '@react-native-picker/picker';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { API_URL } from '../../../constants/config';
// import { useRouter } from 'expo-router';

// type Student = {
//     id: number;
//     name: string;
//     firstLastName: string;
//     secondLastName: string;
// };

// type Course = {
//     id: number;
//     name: string;
//     description: string;
// };

// export default function AdminAsignaciones() {
//     const router = useRouter();

//     const [courseId, setCourseId] = useState<string>('');
//     const [courses, setCourses] = useState<Course[]>([]);
//     const [students, setStudents] = useState<Student[]>([]);
//     const [availableStudents, setAvailableStudents] = useState<Student[]>([]);
//     const [studentId, setStudentId] = useState<string>('');

//     const getToken = async () => await AsyncStorage.getItem('token');

//     // 🔹 Obtener cursos desde API
//     const fetchCourses = async () => {
//         const token = await getToken();
//         if (!token) return;
//         try {
//             const res = await fetch(`${API_URL}/api/courses`, {
//                 headers: { Authorization: `Bearer ${token}` },
//             });
//             const data = await res.json();
//             if (res.ok) setCourses(data);
//             else Alert.alert('Error', data.error || 'No se pudo obtener cursos');
//         } catch (err) {
//             console.error(err);
//         }
//     };

//     // 🔹 Obtener alumnos asignados
//     const fetchStudents = async () => {
//         const token = await getToken();
//         if (!token || !courseId) return;
//         try {
//             const res = await fetch(`${API_URL}/api/course-students/${courseId}`, {
//                 headers: { Authorization: `Bearer ${token}` },
//             });
//             const data = await res.json();
//             if (res.ok) setStudents(data);
//             else Alert.alert('Error', data.error || 'No se pudo obtener alumnos');
//         } catch (err) {
//             console.error(err);
//         }
//     };

//     // 🔹 Obtener alumnos disponibles
//     const fetchAvailableStudents = async () => {
//         const token = await getToken();
//         if (!token || !courseId) return;
//         try {
//             const res = await fetch(`${API_URL}/api/course-students/available/${courseId}`, {
//                 headers: { Authorization: `Bearer ${token}` },
//             });
//             const data = await res.json();
//             if (res.ok) setAvailableStudents(data);
//             else Alert.alert('Error', data.error || 'No se pudo obtener lista de alumnos disponibles');
//         } catch (err) {
//             console.error(err);
//         }
//     };

//     // 🔹 Asignar alumno
//     const assignStudent = async () => {
//         const token = await getToken();
//         if (!token || !courseId || !studentId) {
//             Alert.alert('Selecciona curso y alumno');
//             return;
//         }
//         try {
//             const res = await fetch(`${API_URL}/api/course-students/${courseId}`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//                 body: JSON.stringify({ student_id: studentId }),
//             });
//             const data = await res.json();
//             if (res.ok) {
//                 Alert.alert('Alumno asignado');
//                 setStudentId('');
//                 fetchStudents();
//                 fetchAvailableStudents();
//             } else {
//                 Alert.alert('Error', data.error || 'No se pudo asignar alumno');
//             }
//         } catch (err) {
//             console.error(err);
//         }
//     };

//     // 🔹 Remover alumno (eliminado lógico en tu backend)
//     const removeStudent = async (id: number) => {
//         const token = await getToken();
//         if (!token || !courseId) return;
//         try {
//             const res = await fetch(`${API_URL}/api/course-students/${courseId}/${id}`, {
//                 method: 'DELETE',
//                 headers: { Authorization: `Bearer ${token}` },
//             });
//             const data = await res.json();
//             if (res.ok) {
//                 Alert.alert('Alumno removido');
//                 fetchStudents();
//                 fetchAvailableStudents();
//             } else {
//                 Alert.alert('Error', data.error || 'No se pudo remover alumno');
//             }
//         } catch (err) {
//             console.error(err);
//         }
//     };

//     // 🔹 Efectos
//     useEffect(() => {
//         fetchCourses();
//     }, []);

//     useEffect(() => {
//         if (courseId) {
//             // al cambiar curso limpiamos selección de alumno
//             setStudentId('');
//             fetchStudents();
//             fetchAvailableStudents();
//         } else {
//             setStudents([]);
//             setAvailableStudents([]);
//         }
//     }, [courseId]);

//     return (
//         <View style={styles.container}>

//             <Button
//                 title="Ver alumnos eliminados"
//                 // ✅ usa objeto con pathname + params (más robusto que interpolar string)
//                 onPress={() =>
//                     router.push({
//                         pathname: '/(admin)/course_students/deletedAssignments',
//                         params: { courseId },
//                     })
//                 }
//                 disabled={!courseId}
//             />
//             <Button title="Volver al Panel de control" onPress={() => router.push('/(admin)')} />
//             <Text style={styles.title}>Asignación de Alumnos</Text>

//             {/* Selector de cursos */}
//             <View style={styles.inputBox}>
//                 <Text style={styles.label}>Seleccionar Curso:</Text>
//                 <Picker
//                     selectedValue={courseId}
//                     style={styles.picker}
//                     onValueChange={(value) => setCourseId(String(value))}
//                 >
//                     <Picker.Item label="Selecciona curso..." value="" />
//                     {courses.map((course) => (
//                         <Picker.Item key={course.id} label={course.name} value={String(course.id)} />
//                     ))}
//                 </Picker>
//             </View>

//             {/* Selector de alumnos disponibles */}
//             <View style={styles.inputBox}>
//                 <Text style={styles.label}>Seleccionar Alumno:</Text>
//                 <Picker
//                     selectedValue={studentId}
//                     style={styles.picker}
//                     onValueChange={(value) => setStudentId(String(value))}
//                     enabled={!!courseId && availableStudents.length > 0}
//                 >
//                     <Picker.Item label="Selecciona alumno..." value="" />
//                     {availableStudents.map((student) => (
//                         <Picker.Item
//                             key={student.id}
//                             label={`${student.name} ${student.firstLastName} ${student.secondLastName}`}
//                             value={String(student.id)}
//                         />
//                     ))}
//                 </Picker>
//             </View>

//             <Button title="Asignar Alumno" onPress={assignStudent} disabled={!courseId || !studentId} />

//             {/* Lista de alumnos asignados */}
//             <FlatList
//                 data={students}
//                 keyExtractor={(item) => String(item.id)}
//                 renderItem={({ item }) => (
//                     <View style={styles.card}>
//                         <Text>
//                             {item.name} {item.firstLastName} {item.secondLastName}
//                         </Text>
//                         <Button title="Remover" color="red" onPress={() => removeStudent(item.id)} />
//                     </View>
//                 )}
//                 ListEmptyComponent={
//                     courseId ? <Text>No hay alumnos asignados.</Text> : <Text>Selecciona un curso.</Text>
//                 }
//             />
//         </View>
//     );
// }

// const styles = StyleSheet.create({
//     container: { flex: 1, padding: 20, backgroundColor: '#fff' },
//     title: { fontSize: 24, marginBottom: 20, fontWeight: 'bold' },
//     inputBox: { marginBottom: 15 },
//     label: { fontSize: 16, marginBottom: 5 },
//     picker: { height: 50 },
//     card: { padding: 15, marginBottom: 10, backgroundColor: '#f5f5f5', borderRadius: 8 },
// });
import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    Button,
    Alert,
    StyleSheet,
} from "react-native";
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
};

export default function CourseStudentAssignments() {
    const [courseId, setCourseId] = useState<string>("");
    const [courses, setCourses] = useState<Course[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [availableStudents, setAvailableStudents] = useState<Student[]>([]);
    const [studentId, setStudentId] = useState<string>("");

    const getToken = async () => await AsyncStorage.getItem("token");

    // 📌 Obtener cursos del profesor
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

    // 📌 Obtener estudiantes asignados al curso
    const fetchStudents = async () => {
        const token = await getToken();
        if (!token || !courseId) return;
        try {
            const res = await fetch(`${API_URL}/api/user/course-students/${courseId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setStudents(data);
            else Alert.alert("Error", data.message || "No se pudo obtener estudiantes");
        } catch (err) {
            console.error("fetchStudents:", err);
        }
    };

    // 📌 Obtener estudiantes disponibles para asignar
    const fetchAvailableStudents = async () => {
        const token = await getToken();
        if (!token || !courseId) return;
        try {
            const res = await fetch(`${API_URL}/api/user/course-students/available/${courseId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) setAvailableStudents(data);
            else Alert.alert("Error", data.message || "No se pudo obtener lista de alumnos disponibles");
        } catch (err) {
            console.error("fetchAvailableStudents:", err);
        }
    };

    // 📌 Asignar estudiante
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
                Alert.alert("Éxito", "Alumno asignado correctamente");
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

    // 📌 Remover estudiante del curso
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
                Alert.alert("Éxito", "Alumno removido");
                fetchStudents();
                fetchAvailableStudents();
            } else {
                Alert.alert("Error", data.message || "No se pudo remover alumno");
            }
        } catch (err) {
            console.error("removeStudent:", err);
        }
    };

    // 📌 Efectos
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
            <Text style={styles.title}>Asignación de Estudiantes</Text>

            {/* Selector de cursos */}
            <View style={styles.inputBox}>
                <Text style={styles.label}>Curso:</Text>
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

            {/* Selector de estudiantes */}
            <View style={styles.inputBox}>
                <Text style={styles.label}>Alumno:</Text>
                <Picker
                    selectedValue={studentId}
                    style={styles.picker}
                    onValueChange={(value) => setStudentId(String(value))}
                    enabled={!!courseId && availableStudents.length > 0}
                >
                    <Picker.Item label="Selecciona alumno..." value="" />
                    {availableStudents.map((student) => (
                        <Picker.Item
                            key={student.id}
                            label={`${student.name} ${student.firstLastName}`}
                            value={String(student.id)}
                        />
                    ))}
                </Picker>
            </View>

            <Button title="Asignar Alumno" onPress={assignStudent} disabled={!courseId || !studentId} />

            {/* Lista de alumnos asignados */}
            <FlatList
                data={students}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text>{item.name} {item.firstLastName}</Text>
                        <Button title="Remover" color="red" onPress={() => removeStudent(item.id)} />
                    </View>
                )}
                ListEmptyComponent={
                    courseId ? <Text>No hay alumnos asignados.</Text> : <Text>Selecciona un curso.</Text>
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
