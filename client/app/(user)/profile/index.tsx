import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    TextInput,
    Button,
    StyleSheet,
    ActivityIndicator,
    Alert,
    ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../../../constants/config";

type Profile = {
    id: number;
    name: string;
    firstLastName: string;
    secondLastName: string;
    email: string;
    role: string;
};

export default function ProfileScreen() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(false);
    const [editing, setEditing] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    // Campos de perfil
    const [name, setName] = useState("");
    const [firstLastName, setFirstLastName] = useState("");
    const [secondLastName, setSecondLastName] = useState("");

    // Campos de contraseña
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const getToken = async () => {
        return await AsyncStorage.getItem("token");
    };

    // 📌 Obtener perfil
    const fetchProfile = async () => {
        setLoading(true);
        const token = await getToken();
        if (!token) return;

        try {
            const res = await fetch(`${API_URL}/api/user/profile`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();

            if (res.ok) {
                setProfile(data);
                setName(data.name);
                setFirstLastName(data.firstLastName);
                setSecondLastName(data.secondLastName);
            } else {
                Alert.alert("Error", data.message || "No se pudo obtener el perfil");
            }
        } catch (err) {
            console.error("Error fetchProfile:", err);
            Alert.alert("Error", "No se pudo conectar al servidor");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // 📌 Guardar cambios de perfil
    const saveProfile = async () => {
        const token = await getToken();
        if (!token) return;

        try {
            const res = await fetch(`${API_URL}/api/user/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name,
                    firstLastName,
                    secondLastName,
                }),
            });
            const data = await res.json();

            if (res.ok) {
                Alert.alert("Perfil actualizado", "Tus datos se han guardado correctamente");
                setProfile({ ...profile!, name, firstLastName, secondLastName });
                setEditing(false);
            } else {
                Alert.alert("Error", data.message || "No se pudo actualizar el perfil");
            }
        } catch (err) {
            console.error("Error saveProfile:", err);
            Alert.alert("Error", "No se pudo conectar al servidor");
        }
    };

    // 📌 Cambiar contraseña
    const changePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert("Campos requeridos", "Completa todos los campos de contraseña");
            return;
        }
        if (newPassword !== confirmPassword) {
            Alert.alert("Error", "Las contraseñas no coinciden");
            return;
        }

        const token = await getToken();
        if (!token) return;

        try {
            const res = await fetch(`${API_URL}/api/user/profile/change-password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                }),
            });
            const data = await res.json();

            if (res.ok) {
                Alert.alert("Éxito", "Contraseña actualizada correctamente");
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setChangingPassword(false);
            } else {
                Alert.alert("Error", data.message || "No se pudo cambiar la contraseña");
            }
        } catch (err) {
            console.error("Error changePassword:", err);
            Alert.alert("Error", "No se pudo conectar al servidor");
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="blue" />
            </View>
        );
    }

    if (!profile) {
        return (
            <View style={styles.center}>
                <Text>No se pudo cargar el perfil</Text>
                <Button title="Reintentar" onPress={fetchProfile} />
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Mi Perfil</Text>

            {editing ? (
                <>
                    <TextInput
                        placeholder="Nombre"
                        value={name}
                        onChangeText={setName}
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Apellido Paterno"
                        value={firstLastName}
                        onChangeText={setFirstLastName}
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Apellido Materno"
                        value={secondLastName}
                        onChangeText={setSecondLastName}
                        style={styles.input}
                    />
                    <Button title="Guardar cambios" onPress={saveProfile} />
                    <Button
                        title="Cancelar"
                        color="gray"
                        onPress={() => {
                            setEditing(false);
                            setName(profile.name);
                            setFirstLastName(profile.firstLastName);
                            setSecondLastName(profile.secondLastName);
                        }}
                    />
                </>
            ) : changingPassword ? (
                <>
                    <TextInput
                        placeholder="Contraseña actual"
                        value={currentPassword}
                        onChangeText={setCurrentPassword}
                        secureTextEntry
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Nueva contraseña"
                        value={newPassword}
                        onChangeText={setNewPassword}
                        secureTextEntry
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Confirmar nueva contraseña"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        style={styles.input}
                    />
                    <Button title="Cambiar contraseña" onPress={changePassword} />
                    <Button
                        title="Cancelar"
                        color="gray"
                        onPress={() => {
                            setChangingPassword(false);
                            setCurrentPassword("");
                            setNewPassword("");
                            setConfirmPassword("");
                        }}
                    />
                </>
            ) : (
                <>
                    <Text style={styles.label}>Nombre:</Text>
                    <Text style={styles.value}>{profile.name}</Text>

                    <Text style={styles.label}>Apellido Paterno:</Text>
                    <Text style={styles.value}>{profile.firstLastName}</Text>

                    <Text style={styles.label}>Apellido Materno:</Text>
                    <Text style={styles.value}>{profile.secondLastName}</Text>

                    <Text style={styles.label}>Correo:</Text>
                    <Text style={styles.value}>{profile.email}</Text>

                    <Text style={styles.label}>Rol:</Text>
                    <Text style={styles.value}>{profile.role}</Text>

                    <Button title="Editar perfil" onPress={() => setEditing(true)} />
                    <Button
                        title="Cambiar contraseña"
                        onPress={() => setChangingPassword(true)}
                        color="orange"
                    />
                </>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, padding: 20, backgroundColor: "#fff" },
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
    label: { fontSize: 14, fontWeight: "600", marginTop: 10 },
    value: { fontSize: 16, marginBottom: 5 },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 10,
        borderRadius: 5,
        marginBottom: 10,
    },
    center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
