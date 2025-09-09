// // client/constants/config.ts
// import Constants from 'expo-constants';
// import { Platform } from 'react-native';

// // 🌐 Backend en producción (cambia esto por tu dominio real en producción)
// const PRODUCTION_API_URL = 'https://api.miapp.com';

// // 🌐 Backend en desarrollo local (para móviles Android/iOS)
// const LOCAL_NETWORK_IP = 'http://192.168.1.103:3000';

// // ✅ Detectar si estamos en producción
// const isProduction =
//     Constants.manifest?.releaseChannel !== undefined || process.env.NODE_ENV === 'production';

// let API_URL = '';

// if (isProduction) {
//     // Modo producción
//     API_URL = PRODUCTION_API_URL;
// } else {
//     // Modo desarrollo
//     if (Platform.OS === 'web') {
//         API_URL = 'http://localhost:3000'; // Web local
//     } else {
//         API_URL = Constants.expoConfig?.extra?.API_URL ?? LOCAL_NETWORK_IP; // Móvil local
//     }
// }

// export { API_URL };
// client/constants/config.ts
import Constants from "expo-constants";
import { Platform } from "react-native";

// 🌐 Backend en producción
const PRODUCTION_API_URL = "https://api.miapp.com";

// 🌐 Backend en desarrollo local
const LOCAL_NETWORK_IP = "http://192.168.1.103:3000"; // 👈 usa 3000 porque el server corre en 3000

// ✅ Detectar si estamos en producción
const isProduction =
    Constants.manifest?.releaseChannel !== undefined ||
    process.env.NODE_ENV === "production";

let API_URL = "";

if (isProduction) {
    // Producción
    API_URL = PRODUCTION_API_URL;
} else {
    // Desarrollo
    if (Platform.OS === "web") {
        API_URL = "http://localhost:3000"; // 👈 web local puerto 3000
    } else if (Platform.OS === "android") {
        // Android emulator usa 10.0.2.2 como localhost
        API_URL = "http://10.0.2.2:3000";
    } else if (Platform.OS === "ios") {
        // iOS simulator puede usar localhost
        API_URL = "http://localhost:3000";
    } else {
        // Dispositivo físico
        API_URL = Constants.expoConfig?.extra?.API_URL ?? LOCAL_NETWORK_IP;
    }
}

export { API_URL };

