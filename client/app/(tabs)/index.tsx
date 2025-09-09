// import { useEffect, useState } from 'react';
// import { Button, StyleSheet, ActivityIndicator, LogBox } from 'react-native';
// import { useRouter } from 'expo-router';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { Image } from 'expo-image';

// import { HelloWave } from '@/components/HelloWave';
// import ParallaxScrollView from '@/components/ParallaxScrollView';
// import { ThemedText } from '@/components/ThemedText';
// import { ThemedView } from '@/components/ThemedView';
// import { API_URL } from '@/constants/config';

// LogBox.ignoreLogs([
//   'props.pointerEvents is deprecated',
//   'shadow* style props are deprecated',
// ]);
// export default function HomeScreen() {
//   type User = {
//     id: number;
//     name: string;
//     email: string;
//     role: string;
//   };

//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState(true);

//   const router = useRouter();


//   useEffect(() => {
//     const verifyToken = async () => {
//       const token = await AsyncStorage.getItem('token');
//       if (!token) {
//         router.replace('/_login');
//         return;
//       }

//       try {
//         const res = await fetch(`${API_URL}/api/users/me`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         const data = await res.json();
//         if (res.ok) {
//           setUser(data);
//         } else {
//           router.replace('/_login');
//         }
//       } catch (err) {
//         console.error('Error durante el login:', err);
//         router.replace('/_login');
//       } finally {
//         setLoading(false);
//       }
//     };

//     verifyToken();
//   }, []);


//   const handleLogout = async () => {
//     await AsyncStorage.removeItem('token');
//     router.replace('/_login');
//   };

//   if (loading) {
//     return (
//       <ThemedView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//         <ActivityIndicator size="large" color="#0000ff" />
//         <ThemedText>Cargando...</ThemedText>
//       </ThemedView>
//     );
//   }

//   return (
//     <ParallaxScrollView
//       headerBackgroundColor={{ light: '#A1CEDC', dark: '#fff' }}
//       headerImage={
//         <Image
//           source={require('@/assets/images/partial-react-logo.png')}
//           style={styles.reactLogo}
//         />
//       }>
//       <ThemedView style={styles.titleContainer}>
//         <ThemedText type="title">Bienvenido {user?.name} ({user?.role})</ThemedText>
//         <HelloWave />
//       </ThemedView>
//       <ThemedView style={styles.stepContainer}>
//         <Button title="Cerrar sesión" onPress={handleLogout} />
//       </ThemedView>
//     </ParallaxScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   titleContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   stepContainer: {
//     gap: 8,
//     marginBottom: 8,
//   },
//   reactLogo: {
//     height: 178,
//     width: 290,
//     bottom: 0,
//     left: 0,
//     position: 'absolute',
//   },
// });

import { useEffect, useState } from 'react';
import { Button, StyleSheet, ActivityIndicator, LogBox } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';

import { HelloWave } from '@/components/HelloWave';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { API_URL } from '@/constants/config';

LogBox.ignoreLogs([
  'props.pointerEvents is deprecated',
  'shadow* style props are deprecated',
]);

export default function HomeScreen() {
  type User = {
    id: number;
    name: string;
    email: string;
    role: string;
  };

  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const verifyTokenAndRedirect = async () => {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        router.replace('/_login');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data: User = await res.json();

        if (!res.ok || !data.role) {
          router.replace('/_login');
          return;
        }

        // Redirigir según rol
        switch (data.role) {
          case 'admin':
            router.replace('/(admin)');
            break;
          case 'user':
            router.replace('/(user)');
            break;
          case 'alum':
            router.replace('/(alum)');
            break;
          default:
            router.replace('/_login');
            break;
        }
      } catch (err) {
        console.error('Error durante el login:', err);
        router.replace('/_login');
      } finally {
        setLoading(false);
      }
    };

    verifyTokenAndRedirect();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    router.replace('/_login');
  };

  if (loading) {
    return (
      <ThemedView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
        <ThemedText>Cargando...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#fff' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Bienvenido</ThemedText>
        <HelloWave />
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <Button title="Cerrar sesión" onPress={handleLogout} />
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
});

