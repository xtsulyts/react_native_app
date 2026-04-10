# FASE 4 — Capacidades Nativas del Dispositivo y Persistencia

> **Objetivo:** Acceder a hardware del celular (cámara, ubicación, sensores) y guardar datos localmente.
> **Tu base previa:** Firebase (ya lo usaste en el e-commerce). Lo nuevo aquí es el modelo de permisos mobile, las APIs nativas de Expo y AsyncStorage.
> Esta es la fase más diferente respecto al desarrollo web.

---

## 1. APIs Nativas vía Expo

Expo expone las capacidades del hardware nativo a través de su SDK. No necesitás escribir código nativo (Java/Swift/Kotlin) — Expo lo abstrae.

### ¿Cómo funciona?
```
Tu código TS/JS
      ↓
Expo SDK (JavaScript API)
      ↓
Módulo nativo de Expo (Java / Swift / Kotlin)
      ↓
Hardware del dispositivo
```

### Instalación de módulos Expo

```bash
# SIEMPRE usar npx expo install (no npm install)
# Expo instala la versión compatible con tu versión de Expo SDK
npx expo install expo-camera
npx expo install expo-location
npx expo install expo-image-picker
npx expo install expo-sensors
npx expo install expo-notifications
```

---

## 2. Sistema de Permisos en Mobile

Esta es una diferencia fundamental con web. En mobile, el usuario debe otorgar explícitamente permisos para acceder a recursos sensibles: cámara, micrófono, ubicación, contactos, notificaciones, etc.

### Flujo de permisos

```
App solicita permiso
        ↓
Sistema operativo muestra diálogo al usuario
        ↓
Usuario acepta / rechaza
        ↓
App recibe resultado y actúa en consecuencia
```

### Patrón base de permisos

```tsx
import * as Camera from 'expo-camera';
import { useState } from 'react';
import { TouchableOpacity, Text, View } from 'react-native';

export default function CamaraScreen() {
  const [permiso, setPermiso] = useState<boolean | null>(null);

  const solicitarPermiso = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setPermiso(status === 'granted');
  };

  if (permiso === null) {
    return (
      <View>
        <Text>Necesitamos acceso a la cámara</Text>
        <TouchableOpacity onPress={solicitarPermiso}>
          <Text>Solicitar permiso</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!permiso) {
    return <Text>Permiso denegado. Habilitalo en la configuración del dispositivo.</Text>;
  }

  return <Text>Cámara disponible!</Text>;
}
```

### Verificar permiso sin solicitarlo

```tsx
// Verificar si ya tiene permiso (sin mostrar diálogo)
const { status } = await Camera.getCameraPermissionsAsync();
const tienePermiso = status === 'granted';
```

### Configurar permisos en app.json

```json
{
  "expo": {
    "plugins": [
      [
        "expo-camera",
        {
          "cameraPermission": "La app necesita acceso a tu cámara para tomar fotos."
        }
      ],
      [
        "expo-location",
        {
          "locationWhenInUsePermission": "La app necesita tu ubicación para mostrarte lugares cercanos."
        }
      ]
    ]
  }
}
```

---

## 3. Cámara y Galería

### expo-camera — cámara en vivo

```tsx
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { View, TouchableOpacity, Text, Image } from 'react-native';

export default function Camara() {
  const [permiso, solicitarPermiso] = useCameraPermissions();
  const [foto, setFoto] = useState<string | null>(null);
  const camaraRef = useRef<CameraView>(null);

  if (!permiso?.granted) {
    return (
      <View>
        <TouchableOpacity onPress={solicitarPermiso}>
          <Text>Dar permiso de cámara</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const tomarFoto = async () => {
    const resultado = await camaraRef.current?.takePictureAsync({ quality: 0.8 });
    if (resultado) setFoto(resultado.uri);
  };

  return (
    <View style={{ flex: 1 }}>
      {foto ? (
        <View style={{ flex: 1 }}>
          <Image source={{ uri: foto }} style={{ flex: 1 }} />
          <TouchableOpacity onPress={() => setFoto(null)}>
            <Text>Nueva foto</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <CameraView style={{ flex: 1 }} ref={camaraRef} facing="back" />
          <TouchableOpacity onPress={tomarFoto} style={{ padding: 20, alignItems: 'center' }}>
            <Text>Tomar foto</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
```

### expo-image-picker — elegir de la galería

```tsx
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { TouchableOpacity, Text, Image, View } from 'react-native';

export default function SelectorImagen() {
  const [imagen, setImagen] = useState<string | null>(null);

  const elegirImagen = async () => {
    // Solicitar permiso a la galería
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Necesitamos permiso para acceder a tu galería');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,    // permite recortar
      aspect: [4, 3],         // proporción del recorte
      quality: 0.8,
    });

    if (!resultado.canceled) {
      setImagen(resultado.assets[0].uri);
    }
  };

  return (
    <View>
      <TouchableOpacity onPress={elegirImagen}>
        <Text>Elegir imagen</Text>
      </TouchableOpacity>
      {imagen && <Image source={{ uri: imagen }} style={{ width: 200, height: 200 }} />}
    </View>
  );
}
```

---

## 4. Geolocalización

```tsx
import * as Location from 'expo-location';
import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface Coordenadas {
  latitud: number;
  longitud: number;
}

export default function Ubicacion() {
  const [coordenadas, setCoordenadas] = useState<Coordenadas | null>(null);
  const [loading, setLoading] = useState(false);

  const obtenerUbicacion = async () => {
    setLoading(true);

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      alert('Permiso de ubicación denegado');
      setLoading(false);
      return;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    setCoordenadas({
      latitud: location.coords.latitude,
      longitud: location.coords.longitude,
    });
    setLoading(false);
  };

  return (
    <View>
      <TouchableOpacity onPress={obtenerUbicacion} disabled={loading}>
        <Text>{loading ? 'Obteniendo...' : 'Mi ubicación'}</Text>
      </TouchableOpacity>
      {coordenadas && (
        <Text>
          Lat: {coordenadas.latitud.toFixed(6)}, Lon: {coordenadas.longitud.toFixed(6)}
        </Text>
      )}
    </View>
  );
}
```

---

## 5. Sensores con expo-sensors

```tsx
import { Accelerometer } from 'expo-sensors';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

interface DatosSensor {
  x: number;
  y: number;
  z: number;
}

export default function SensorAcelerometro() {
  const [datos, setDatos] = useState<DatosSensor>({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    Accelerometer.setUpdateInterval(500); // actualizar cada 500ms

    const suscripcion = Accelerometer.addListener((datosSensor) => {
      setDatos(datosSensor);
    });

    // IMPORTANTE: siempre limpiar la suscripción
    return () => suscripcion.remove();
  }, []);

  return (
    <View>
      <Text>Acelerómetro:</Text>
      <Text>X: {datos.x.toFixed(3)}</Text>
      <Text>Y: {datos.y.toFixed(3)}</Text>
      <Text>Z: {datos.z.toFixed(3)}</Text>
    </View>
  );
}
```

---

## 6. AsyncStorage — Persistencia Local

### ¿Qué es AsyncStorage?
El equivalente mobile de `localStorage` en web, pero **siempre asíncrono**. Guarda datos como strings en el dispositivo, persisten aunque se cierre la app.

```bash
npx expo install @react-native-async-storage/async-storage
```

### Operaciones básicas

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage';

// Guardar un string
await AsyncStorage.setItem('nombre', 'Juan');

// Leer un string
const nombre = await AsyncStorage.getItem('nombre');
// nombre puede ser string | null

// Guardar un objeto (hay que serializar a JSON)
const usuario = { id: 1, email: 'juan@mail.com', token: 'abc123' };
await AsyncStorage.setItem('usuario', JSON.stringify(usuario));

// Leer un objeto
const raw = await AsyncStorage.getItem('usuario');
const usuario = raw ? JSON.parse(raw) : null;

// Eliminar un item
await AsyncStorage.removeItem('nombre');

// Limpiar todo el storage
await AsyncStorage.clear();

// Obtener todas las keys guardadas
const keys = await AsyncStorage.getAllKeys();
```

### Patrón con try/catch (siempre usarlo)

```tsx
const guardarToken = async (token: string) => {
  try {
    await AsyncStorage.setItem('auth_token', token);
  } catch (e) {
    console.error('Error guardando token:', e);
  }
};

const obtenerToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('auth_token');
  } catch (e) {
    console.error('Error leyendo token:', e);
    return null;
  }
};
```

### Custom hook de persistencia

```tsx
// hooks/useStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';

export function useStorage<T>(key: string, valorInicial: T) {
  const [valor, setValor] = useState<T>(valorInicial);
  const [loading, setLoading] = useState(true);

  // Cargar al montar
  useEffect(() => {
    AsyncStorage.getItem(key)
      .then(raw => {
        if (raw !== null) setValor(JSON.parse(raw));
      })
      .finally(() => setLoading(false));
  }, [key]);

  // Guardar cuando cambia
  const guardar = async (nuevoValor: T) => {
    setValor(nuevoValor);
    await AsyncStorage.setItem(key, JSON.stringify(nuevoValor));
  };

  const borrar = async () => {
    setValor(valorInicial);
    await AsyncStorage.removeItem(key);
  };

  return { valor, guardar, borrar, loading };
}

// Uso
const { valor: favoritos, guardar: setFavoritos } = useStorage<number[]>('favoritos', []);
```

---

## 7. Firebase en React Native

Ya usaste Firebase en tu e-commerce web. En RN la configuración es diferente.

```bash
npx expo install @react-native-firebase/app
# O la alternativa más sencilla para Expo Managed:
npm install firebase
```

### Configuración (con el SDK web de Firebase, compatible con Expo)

```tsx
// config/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'tu-api-key',
  authDomain: 'tu-proyecto.firebaseapp.com',
  projectId: 'tu-proyecto-id',
  storageBucket: 'tu-proyecto.appspot.com',
  messagingSenderId: '123456789',
  appId: '1:123:web:abc',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

### Auth con Firebase en RN

```tsx
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';

// Login
const login = async (email: string, password: string) => {
  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    return user;
  } catch (e: any) {
    throw new Error(e.message);
  }
};

// Registro
const registro = async (email: string, password: string) => {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  return user;
};

// Logout
const logout = () => signOut(auth);
```

### Persistencia del usuario con AsyncStorage + Context

```tsx
// context/AuthContext.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../config/firebase';

interface AuthContextType {
  usuario: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ usuario: null, loading: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUsuario(user);
      setLoading(false);
    });
    return unsubscribe;  // cleanup: cancelar suscripción
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

---

## Ejercicio práctico Fase 4

Construir una app de "Diario de fotos con ubicación":

1. **Pantalla principal:** Lista de entradas del diario (de AsyncStorage)
2. **Nueva entrada:** 
   - Elegir foto de la galería
   - Obtener ubicación actual
   - Escribir nota de texto
   - Guardar en AsyncStorage
3. **Ver entrada:** Mostrar foto, ubicación y nota
4. **Bonus:** Autenticación con Firebase para asociar el diario al usuario

**Checklist:**
- [ ] Permiso de galería y ubicación solicitados correctamente
- [ ] AsyncStorage para persistencia de entradas
- [ ] Custom hook `useStorage` para las entradas
- [ ] Cleanup en useEffect de suscripciones/sensores
- [ ] Estados de loading mientras se obtiene ubicación
- [ ] Manejo de permiso denegado con mensaje claro al usuario

---

## Puntos clave a recordar
- **Siempre usar `npx expo install`** para módulos nativos, no `npm install`
- Solicitar permisos antes de usar cualquier API nativa
- Manejar el caso de permiso denegado con un mensaje claro
- AsyncStorage es asíncrono — siempre `await` y siempre `try/catch`
- Los objetos en AsyncStorage deben ir con `JSON.stringify` / `JSON.parse`
- **Limpiar suscripciones** de sensores en el return del useEffect
- El usuario puede revocar permisos desde configuración del dispositivo — verificar siempre antes de usar
