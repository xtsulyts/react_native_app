# FASE 5 — Navegación Avanzada, Animaciones, Testing y Build

> **Objetivo:** Dominar los patrones de navegación real en apps mobile, agregar microinteracciones y publicar la app.
> **Tu base previa:** Ya conocés Stack navigation de la Fase 2. Esta fase agrega Tabs y Drawer, animaciones y el pipeline de build/publicación con Expo.

---

## 1. Navegación Avanzada — Tabs y Drawer

### Instalación

```bash
npm install @react-navigation/bottom-tabs
npm install @react-navigation/drawer
npx expo install react-native-gesture-handler react-native-reanimated
```

### Bottom Tab Navigator

El patrón más común en apps mobile: barra de íconos en la parte inferior.

```tsx
// App.tsx
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from './screens/Home';
import BuscarScreen from './screens/Buscar';
import PerfilScreen from './screens/Perfil';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#6200ee',
          tabBarInactiveTintColor: '#999',
          tabBarStyle: { backgroundColor: '#fff', paddingBottom: 4 },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Inicio',
            tabBarIcon: ({ color, size }) => (
              <Text style={{ color, fontSize: size }}>🏠</Text>
              // Reemplazar con un ícono real usando expo-vector-icons
            ),
          }}
        />
        <Tab.Screen
          name="Buscar"
          component={BuscarScreen}
          options={{ tabBarLabel: 'Buscar' }}
        />
        <Tab.Screen
          name="Perfil"
          component={PerfilScreen}
          options={{ tabBarLabel: 'Perfil' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

### Íconos con @expo/vector-icons

```bash
# Ya viene con Expo, no necesita instalación
```

```tsx
import { Ionicons } from '@expo/vector-icons';

<Tab.Screen
  name="Home"
  component={HomeScreen}
  options={{
    tabBarIcon: ({ color, size }) => (
      <Ionicons name="home-outline" size={size} color={color} />
    ),
  }}
/>
```

Íconos disponibles: https://icons.expo.fyi — incluye Ionicons, MaterialIcons, FontAwesome, etc.

### Drawer Navigator

Menú lateral que se desliza desde el borde de la pantalla.

```tsx
import { createDrawerNavigator } from '@react-navigation/drawer';

const Drawer = createDrawerNavigator();

<Drawer.Navigator
  screenOptions={{
    drawerActiveTintColor: '#6200ee',
    drawerStyle: { backgroundColor: '#f5f5f5', width: 240 },
  }}
>
  <Drawer.Screen name="Home" component={HomeScreen} options={{ title: 'Inicio' }} />
  <Drawer.Screen name="Configuracion" component={ConfigScreen} options={{ title: 'Ajustes' }} />
</Drawer.Navigator>
```

### Navegación anidada (Stack dentro de Tabs)

Este es el patrón más común en apps reales: cada tab tiene su propio Stack.

```tsx
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const HomeStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Stack para la pestaña Home
function HomeStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="HomeList" component={HomeScreen} />
      <HomeStack.Screen name="Detalle" component={DetalleScreen} />
    </HomeStack.Navigator>
  );
}

// El Tab usa el Stack como componente
function AppTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Home" component={HomeStackNavigator} options={{ headerShown: false }} />
      <Tab.Screen name="Perfil" component={PerfilScreen} />
    </Tab.Navigator>
  );
}
```

**Por qué `headerShown: false`?** Porque el Stack interno ya tiene su propio header — si no lo ocultás, tendrías dos headers apilados.

---

## 2. Animaciones en React Native

### La Animated API de RN (built-in)

La Animated API de RN corre en un hilo separado del JS para mejor rendimiento.

```tsx
import { Animated, TouchableOpacity, Text } from 'react-native';
import { useRef } from 'react';

export default function BotonAnimado() {
  const escala = useRef(new Animated.Value(1)).current;

  const alPresionar = () => {
    // Secuencia: reducir → restaurar
    Animated.sequence([
      Animated.spring(escala, { toValue: 0.9, useNativeDriver: true }),
      Animated.spring(escala, { toValue: 1, useNativeDriver: true }),
    ]).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: escala }] }}>
      <TouchableOpacity onPress={alPresionar} style={{ padding: 16, backgroundColor: '#6200ee' }}>
        <Text style={{ color: '#fff' }}>Presioname</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
```

### Tipos de animación

```tsx
// Spring — físico, rebota suavemente
Animated.spring(valor, {
  toValue: 1,
  tension: 40,
  friction: 7,
  useNativeDriver: true,
}).start();

// Timing — lineal o con easing
Animated.timing(valor, {
  toValue: 1,
  duration: 300,
  easing: Easing.out(Easing.cubic),
  useNativeDriver: true,
}).start();

// Sequence — una tras otra
Animated.sequence([animacion1, animacion2]).start();

// Parallel — al mismo tiempo
Animated.parallel([animacion1, animacion2]).start();
```

### Propiedades animables
- `opacity` — fade in/out
- `transform: [{ scale }]` — zoom
- `transform: [{ translateX }]` — mover horizontalmente
- `transform: [{ translateY }]` — mover verticalmente
- `transform: [{ rotate }]` — rotar (valor como string: `'45deg'`)

### Fade in al montar

```tsx
import { Animated, useEffect, useRef } from 'react';

export default function FadeIn({ children }: { children: React.ReactNode }) {
  const opacidad = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacidad, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{ opacity: opacidad }}>
      {children}
    </Animated.View>
  );
}
```

### React Native Reanimated (más potente)

Para animaciones más complejas, Reanimated es la librería estándar de la industria.

```bash
npx expo install react-native-reanimated
```

```tsx
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { TouchableOpacity } from 'react-native';

export default function BotonReanimated() {
  const escala = useSharedValue(1);

  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }],
  }));

  return (
    <Animated.View style={estiloAnimado}>
      <TouchableOpacity
        onPressIn={() => { escala.value = withSpring(0.9); }}
        onPressOut={() => { escala.value = withSpring(1); }}
        style={{ padding: 16, backgroundColor: '#6200ee' }}
      >
        <Text style={{ color: '#fff' }}>Botón</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
```

### Microinteracciones comunes

**Skeleton loader (mientras carga data):**
```tsx
const opacidad = useRef(new Animated.Value(0.3)).current;

useEffect(() => {
  Animated.loop(
    Animated.sequence([
      Animated.timing(opacidad, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(opacidad, { toValue: 0.3, duration: 800, useNativeDriver: true }),
    ])
  ).start();
}, []);

// Usar en un View con fondo gris — simula carga
<Animated.View style={{ opacity: opacidad, backgroundColor: '#e0e0e0', height: 20, borderRadius: 4 }} />
```

---

## 3. Arquitectura del Proyecto Final

### Estructura recomendada para un proyecto real

```
mi-app/
├── app.json
├── App.tsx
├── src/
│   ├── navigation/
│   │   ├── AppNavigator.tsx      // navegación principal
│   │   ├── HomeStack.tsx         // stack de la tab Home
│   │   └── types.ts              // tipos de params
│   ├── screens/
│   │   ├── Home/
│   │   │   ├── index.tsx
│   │   │   └── styles.ts
│   │   └── Detalle/
│   │       └── index.tsx
│   ├── components/
│   │   ├── common/               // Button, Card, Input, etc.
│   │   └── specific/             // componentes de pantallas
│   ├── hooks/
│   │   ├── useFetch.ts
│   │   └── useStorage.ts
│   ├── services/
│   │   └── api.ts
│   ├── context/
│   │   ├── ThemeContext.tsx
│   │   └── AuthContext.tsx
│   ├── types/
│   │   └── index.ts
│   └── theme/
│       ├── colors.ts
│       ├── spacing.ts
│       └── typography.ts
└── assets/
```

### Flujos de navegación comunes

**App con autenticación:**
```
App.tsx
└── NavigationContainer
    ├── AuthStack (si NO logueado)
    │   ├── Login
    │   └── Registro
    └── AppTabs (si logueado)
        ├── HomeStack
        │   ├── HomeList
        │   └── Detalle
        ├── BuscarStack
        └── PerfilStack
```

```tsx
// App.tsx — selección condicional de navegador
export default function App() {
  const { usuario, loading } = useAuth();

  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer>
      {usuario ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
```

---

## 4. Testing con Expo

### Jest + React Native Testing Library

```bash
npm install --save-dev jest @testing-library/react-native @testing-library/jest-native
```

```tsx
// __tests__/Contador.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import Contador from '../components/Contador';

describe('Contador', () => {
  it('muestra 0 al iniciar', () => {
    const { getByText } = render(<Contador />);
    expect(getByText('0')).toBeTruthy();
  });

  it('incrementa al presionar el botón', () => {
    const { getByText } = render(<Contador />);
    fireEvent.press(getByText('Sumar'));
    expect(getByText('1')).toBeTruthy();
  });
});
```

### Expo Test — pruebas en dispositivo real

```bash
npx expo start --test
```

---

## 5. Builds y Publicación con EAS (Expo Application Services)

### ¿Qué es EAS?
EAS Build es el servicio de Expo para compilar tu app en la nube y generar:
- `.apk` / `.aab` para Android (Play Store)
- `.ipa` para iOS (App Store)

### Instalación y configuración

```bash
npm install -g eas-cli
eas login
eas build:configure    # genera eas.json
```

**eas.json generado:**
```json
{
  "cli": { "version": ">= 5.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {}
  }
}
```

### Generar un build

```bash
# Build de Android para pruebas (APK)
eas build --platform android --profile preview

# Build de iOS para pruebas
eas build --platform ios --profile preview

# Build de producción para las tiendas
eas build --platform all --profile production
```

### Publicar actualizaciones sin rebuild

EAS Update permite publicar cambios de JS sin generar un build nuevo:

```bash
npx expo install expo-updates
eas update --branch production --message "Fix del bug de login"
```

### Requisitos para publicar

**Google Play Store:**
1. Cuenta de desarrollador Google ($25 pago único)
2. Build `.aab` generado con EAS
3. Screenshots, descripción, íconos en el Play Console
4. Política de privacidad (obligatoria)

**Apple App Store:**
1. Apple Developer Program ($99/año)
2. Build `.ipa` firmado
3. Revisión manual de Apple (puede tardar días)

### Configuración de app.json para producción

```json
{
  "expo": {
    "name": "Mi App",
    "slug": "mi-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "backgroundColor": "#6200ee"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#6200ee"
      },
      "package": "com.tunombre.miapp",
      "versionCode": 1
    },
    "ios": {
      "bundleIdentifier": "com.tunombre.miapp",
      "buildNumber": "1"
    }
  }
}
```

---

## 6. Checklist del Proyecto Final

El proyecto final del curso integra todos los temas. Asegurate de cubrir:

### Funcional
- [ ] Navegación con Tabs + Stack anidado
- [ ] Al menos 3 pantallas funcionales
- [ ] Consumo de una API real
- [ ] Persistencia local (AsyncStorage)
- [ ] Al menos una capacidad nativa (cámara, ubicación, etc.)
- [ ] Autenticación (Firebase u otro)

### UI/UX
- [ ] Tema consistente (colores, tipografía, espaciado)
- [ ] Estados de loading y error en todos los fetches
- [ ] Animaciones en al menos 2 interacciones
- [ ] Diseño responsivo (funciona en pantallas chicas y grandes)
- [ ] Dark/light mode

### Código
- [ ] TypeScript en todos los archivos
- [ ] Custom hooks para lógica reutilizable
- [ ] Componentes separados en `components/`
- [ ] Servicios de API separados en `services/`
- [ ] Sin console.log en producción

### Publicación
- [ ] `app.json` completo con íconos y splash
- [ ] Build generado con EAS
- [ ] APK funcional instalado en dispositivo real

---

## Recursos clave
- React Navigation docs: https://reactnavigation.org/docs
- Reanimated docs: https://docs.swmansion.com/react-native-reanimated
- EAS Build docs: https://docs.expo.dev/build/introduction
- Expo vector icons: https://icons.expo.fyi
- Play Console: https://play.google.com/console
