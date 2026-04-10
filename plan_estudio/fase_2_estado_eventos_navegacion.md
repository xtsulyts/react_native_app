# FASE 2 — Estado, Eventos y Navegación

> **Objetivo:** Manejar interacciones del usuario y moverse entre pantallas.
> **Tu base previa:** useState, eventos en React web, lógica de renderizado — se asume conocido.
> Esta fase se enfoca en las diferencias de eventos en mobile y en React Navigation (100% nuevo).

---

## 1. Estado y Eventos en React Native

### useState — igual que en web
```tsx
import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export default function Contador() {
  const [count, setCount] = useState(0);

  return (
    <View>
      <Text>{count}</Text>
      <TouchableOpacity onPress={() => setCount(count + 1)}>
        <Text>Sumar</Text>
      </TouchableOpacity>
    </View>
  );
}
```

### Diferencias de eventos: web vs RN

| Evento web | Evento RN | Componente |
|---|---|---|
| `onClick` | `onPress` | TouchableOpacity, Pressable, Button |
| `onChange` | `onChangeText` | TextInput |
| `onSubmit` | `onSubmitEditing` | TextInput |
| `onFocus` | `onFocus` | TextInput |
| `onMouseOver` | `onPressIn` / `onPressOut` | Pressable |
| `onScroll` | `onScroll` | ScrollView, FlatList |

### TextInput con estado
```tsx
import { useState } from 'react';
import { TextInput, Text, View, StyleSheet } from 'react-native';

export default function Formulario() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.form}>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}           // recibe el string directamente (no el event)
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Contraseña"
        secureTextEntry
      />
      <Text>Email: {email}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { padding: 20 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
});
```

**Diferencia clave:** En web `onChange` te da un `event` y sacás `event.target.value`. En RN `onChangeText` te da el string directamente.

### Teclado virtual — problema frecuente
El teclado virtual puede tapar el formulario. Solución:

```tsx
import { KeyboardAvoidingView, Platform } from 'react-native';

<KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  style={{ flex: 1 }}
>
  {/* tu formulario aquí */}
</KeyboardAvoidingView>
```

### Renderizado condicional — igual que en web
```tsx
const [logueado, setLogueado] = useState(false);

// Operador ternario
{logueado ? <Inicio /> : <Login />}

// Short circuit
{logueado && <BotonCerrarSesion />}
```

---

## 2. React Navigation — Navegación entre pantallas

### ¿Por qué React Navigation?
En web tenés el router del browser (React Router, Next.js). En mobile no hay historial de browser. React Navigation simula ese comportamiento con un Stack (pila) de pantallas.

### Instalación

```bash
npm install @react-navigation/native
npx expo install react-native-screens react-native-safe-area-context

# Para navegación en Stack
npm install @react-navigation/native-stack
```

### Estructura base

```tsx
// App.tsx
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PantallaHome from './screens/Home';
import PantallaDetalle from './screens/Detalle';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={PantallaHome} />
        <Stack.Screen name="Detalle" component={PantallaDetalle} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

### Navegar entre pantallas

```tsx
// screens/Home.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function Home() {
  const navigation = useNavigation();

  return (
    <View>
      <Text>Pantalla Home</Text>
      <TouchableOpacity onPress={() => navigation.navigate('Detalle')}>
        <Text>Ir a Detalle</Text>
      </TouchableOpacity>
    </View>
  );
}
```

### Pasar parámetros entre pantallas

```tsx
// Desde la pantalla origen — enviar params
navigation.navigate('Detalle', { id: 42, titulo: 'Película ejemplo' });

// En la pantalla destino — recibir params
import { useRoute } from '@react-navigation/native';

export default function Detalle() {
  const route = useRoute();
  const { id, titulo } = route.params;

  return <Text>{titulo} — ID: {id}</Text>;
}
```

### Tipado de params con TypeScript (importante para vos)

```tsx
// types/navigation.ts
export type RootStackParamList = {
  Home: undefined;                          // sin params
  Detalle: { id: number; titulo: string };  // con params tipados
};

// App.tsx
import { RootStackParamList } from './types/navigation';
const Stack = createNativeStackNavigator<RootStackParamList>();

// screens/Detalle.tsx
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Detalle'>;

export default function Detalle({ route }: Props) {
  const { id, titulo } = route.params; // tipado correcto
  return <Text>{titulo}</Text>;
}
```

### Opciones de la pantalla (header)

```tsx
// Configurar el header de una pantalla
<Stack.Screen
  name="Detalle"
  component={PantallaDetalle}
  options={{
    title: 'Ver Detalle',
    headerStyle: { backgroundColor: '#6200ee' },
    headerTintColor: '#fff',
    headerTitleStyle: { fontWeight: 'bold' },
    headerShown: true,          // false para ocultar el header
  }}
/>

// O desde dentro del componente
import { useLayoutEffect } from 'react';

export default function Detalle({ navigation }) {
  useLayoutEffect(() => {
    navigation.setOptions({ title: 'Título dinámico' });
  }, [navigation]);
}
```

### Volver atrás

```tsx
// Volver a la pantalla anterior (equivalente al botón Back)
navigation.goBack();

// Volver a una pantalla específica del stack
navigation.navigate('Home');

// Volver al inicio del stack (borra el historial)
navigation.popToTop();
```

---

## 3. Material Design en React Native

### ¿Qué es Material Design?
Sistema de diseño de Google usado en Android. Define reglas visuales: espaciado, tipografía, colores, elevación, componentes como cards, botones, FABs, etc.

### Principios clave a aplicar en RN

**1. Elevación (sombras)**
```tsx
// Simula profundidad con sombra
const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    // Android
    elevation: 4,
    // iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
});
```

**2. Sistema de colores**
Material Design usa roles de color: primary, secondary, surface, background, error.
```tsx
const colores = {
  primary: '#6200ee',
  primaryVariant: '#3700b3',
  secondary: '#03dac6',
  background: '#ffffff',
  surface: '#ffffff',
  error: '#b00020',
  onPrimary: '#ffffff',   // color del texto sobre primary
  onSurface: '#000000',
};
```

**3. Espaciado de 8px**
Material recomienda múltiplos de 8 para márgenes y paddings: 8, 16, 24, 32...

**4. React Native Paper — librería Material Design para RN**
```bash
npm install react-native-paper
```

```tsx
import { Button, Card, Title, Paragraph } from 'react-native-paper';

<Card style={{ margin: 16 }}>
  <Card.Content>
    <Title>Título de la card</Title>
    <Paragraph>Descripción del contenido.</Paragraph>
  </Card.Content>
  <Card.Actions>
    <Button onPress={() => {}}>Acción</Button>
  </Card.Actions>
</Card>
```

---

## Ejercicio práctico Fase 2

Crear una mini app de 2 pantallas:

**Pantalla 1 (Home):**
- Campo de texto para ingresar un nombre
- Botón "Ver perfil"
- Al presionar navega a Pantalla 2 pasando el nombre como param

**Pantalla 2 (Perfil):**
- Muestra el nombre recibido
- Botón "Volver" que llama `navigation.goBack()`
- Card con estilo Material Design

```tsx
// Estructura de archivos sugerida
mi-app/
├── App.tsx                  // NavigationContainer + Stack
├── types/navigation.ts      // RootStackParamList
└── screens/
    ├── Home.tsx
    └── Perfil.tsx
```

---

## Puntos clave a recordar
- `onPress` (no `onClick`), `onChangeText` (no `onChange`)
- `navigation.navigate('Nombre')` para navegar, `navigation.goBack()` para volver
- Siempre tipar los params con `RootStackParamList` en TypeScript
- `KeyboardAvoidingView` para formularios con teclado virtual
- `Platform.OS === 'ios'` para comportamiento diferente entre plataformas
