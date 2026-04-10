# FASE 1 — Entorno y Componentes Base en React Native

> **Objetivo:** Tener el entorno funcionando y entender cómo React Native difiere de React web a nivel de componentes y estilos.
> **Tu base previa:** React, TypeScript, Vite, CSS — se asume conocido. Esta fase cubre SOLO lo nuevo o diferente.

---

## 1. Expo CLI — Setup del entorno

### ¿Qué es Expo?
Expo es una plataforma construida sobre React Native que simplifica el desarrollo mobile. En lugar de configurar Android Studio / Xcode manualmente, Expo abstrae esa complejidad.

Existen dos modos:
- **Expo Go:** app en tu celular que ejecuta tu proyecto directamente (ideal para aprender)
- **Expo Managed Workflow:** Expo gestiona los builds nativos por vos
- **Bare Workflow:** acceso total al código nativo (como React Native puro)

Para el curso y pre-curso usamos **Expo Go + Managed Workflow**.

### Instalación

```bash
# Instalar Expo CLI globalmente
npm install -g expo-cli

# Crear un nuevo proyecto
npx create-expo-app nombre-del-proyecto

# Con TypeScript (recomendado dado tu background)
npx create-expo-app nombre-del-proyecto --template blank-typescript

# Entrar al proyecto e iniciar
cd nombre-del-proyecto
npx expo start
```

### Estructura de un proyecto Expo

```
mi-app/
├── app/                  # Si usas Expo Router (nuevo)
├── assets/               # Imágenes, fonts, íconos
├── components/           # Componentes reutilizables
├── app.json              # Config de Expo (nombre, íconos, splash)
├── App.tsx               # Entry point principal
├── babel.config.js       # Config de Babel
├── tsconfig.json         # Config TypeScript
└── package.json
```

### Expo Go — desarrollo en tu celular
1. Instalar **Expo Go** desde Play Store o App Store
2. Ejecutar `npx expo start` en la terminal
3. Escanear el QR con Expo Go
4. Los cambios se reflejan en tiempo real (hot reload)

### Diferencia con Vite/React web
| React Web (Vite) | React Native (Expo) |
|---|---|
| `npm run dev` → abre en browser | `npx expo start` → abre en Expo Go / emulador |
| Hot reload en browser | Hot reload en dispositivo físico o emulador |
| Deployás a un hosting | Compilás un `.apk` / `.ipa` |

---

## 2. Componentes Básicos de React Native

### La diferencia fundamental
En React web usás HTML (`div`, `span`, `p`, `img`). En React Native **no existe el DOM**. En su lugar usás componentes que se traducen a elementos nativos de Android/iOS.

| React Web | React Native | Descripción |
|---|---|---|
| `<div>` | `<View>` | Contenedor genérico |
| `<span>` / `<p>` | `<Text>` | Todo texto DEBE estar en `<Text>` |
| `<img>` | `<Image>` | Imágenes locales o remotas |
| `<input>` | `<TextInput>` | Campo de texto |
| `<button>` | `<TouchableOpacity>` / `<Pressable>` | Elemento presionable |
| `<ul>` con `.map()` | `<FlatList>` | Listas largas optimizadas |
| `<div style={{overflow: scroll}}>` | `<ScrollView>` | Contenedor scrolleable |

### View
```tsx
import { View } from 'react-native';

// Equivalente a <div>. No muestra nada visualmente por sí solo.
// Sirve para agrupar y organizar layout.
<View style={{ flex: 1, backgroundColor: '#fff' }}>
  {/* hijos aquí */}
</View>
```

### Text
```tsx
import { Text } from 'react-native';

// REGLA IMPORTANTE: Todo texto debe estar dentro de <Text>
// Si ponés texto sueldo dentro de <View> hay error en runtime.
<Text style={{ fontSize: 18, color: '#333' }}>Hola mundo</Text>
```

### Image
```tsx
import { Image } from 'react-native';

// Imagen local
<Image source={require('./assets/logo.png')} style={{ width: 100, height: 100 }} />

// Imagen remota — SIEMPRE hay que especificar width y height
<Image source={{ uri: 'https://ejemplo.com/foto.jpg' }} style={{ width: 200, height: 200 }} />
```

### TextInput
```tsx
import { TextInput } from 'react-native';
import { useState } from 'react';

const [valor, setValor] = useState('');

<TextInput
  value={valor}
  onChangeText={setValor}        // equivalente a onChange en web
  placeholder="Escribí algo..."
  style={{ borderWidth: 1, padding: 8 }}
  secureTextEntry={true}         // para passwords
  keyboardType="numeric"         // muestra teclado numérico
/>
```

### TouchableOpacity y Pressable
```tsx
import { TouchableOpacity, Pressable, Text } from 'react-native';

// TouchableOpacity — reduce opacidad al presionar (clásico)
<TouchableOpacity onPress={() => console.log('presionado')} style={{ padding: 12 }}>
  <Text>Presioname</Text>
</TouchableOpacity>

// Pressable — más moderno, más control sobre estados
<Pressable
  onPress={() => console.log('press')}
  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1, padding: 12 })}
>
  <Text>Presioname</Text>
</Pressable>
```

### ScrollView
```tsx
import { ScrollView } from 'react-native';

// Para contenido que puede exceder la pantalla
// ADVERTENCIA: No usar para listas largas (usa FlatList en su lugar)
<ScrollView>
  {/* mucho contenido aquí */}
</ScrollView>
```

### FlatList — listas optimizadas
```tsx
import { FlatList, Text, View } from 'react-native';

const datos = [
  { id: '1', nombre: 'Item 1' },
  { id: '2', nombre: 'Item 2' },
];

<FlatList
  data={datos}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => (
    <View>
      <Text>{item.nombre}</Text>
    </View>
  )}
/>
```

**¿Por qué FlatList y no `.map()`?**
FlatList virtualiza la lista: solo renderiza los elementos visibles en pantalla. Con `.map()` y `ScrollView` renderizás toda la lista de una, lo que destruye el rendimiento con listas largas.

---

## 3. StyleSheet y Sistema de Estilos

### No hay CSS
En RN no existe CSS ni clases. Los estilos son **objetos JavaScript** y se aplican con la prop `style`.

### StyleSheet.create
```tsx
import { StyleSheet, View, Text } from 'react-native';

export default function MiComponente() {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Hola</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
});
```

**¿Por qué `StyleSheet.create` y no un objeto plano?**
- Valida los estilos en desarrollo (te avisa si ponés una propiedad que no existe)
- Optimiza el rendimiento (serializa los estilos una sola vez)

### Diferencias de propiedades CSS → RN

| CSS | React Native | Notas |
|---|---|---|
| `background-color` | `backgroundColor` | camelCase siempre |
| `font-size` | `fontSize` | número, no string |
| `margin-top` | `marginTop` | |
| `border-radius` | `borderRadius` | |
| `display: flex` | default | Flexbox es el default en RN |
| `flex-direction: row` | `flexDirection: 'row'` | default es 'column' (distinto a web) |
| `box-shadow` | `shadowColor` + props | diferente en iOS y Android |
| `border` | `borderWidth` + `borderColor` | |

### Flexbox en RN vs web
- En web, el eje principal por defecto es **horizontal** (`flex-direction: row`)
- En RN, el eje principal por defecto es **vertical** (`flexDirection: 'column'`)
- El resto del comportamiento de Flexbox es igual

```tsx
// Centrar algo en pantalla
const styles = StyleSheet.create({
  centrado: {
    flex: 1,
    justifyContent: 'center',  // eje principal (vertical por default)
    alignItems: 'center',      // eje cruzado (horizontal por default)
  },
});
```

### Estilos inline vs StyleSheet
```tsx
// Inline — válido pero menos performante
<View style={{ flex: 1, backgroundColor: 'red' }} />

// Múltiples estilos — usar array
<View style={[styles.base, styles.variante, { marginTop: 10 }]} />
```

---

## Ejercicio práctico Fase 1

Crear una pantalla de perfil de usuario con:
1. Foto (Image con URI remota)
2. Nombre y descripción (Text)
3. Lista de habilidades (FlatList)
4. Botón de "Contactar" (TouchableOpacity)
5. Todo centrado y con estilos via StyleSheet

```tsx
// App.tsx — estructura sugerida
import { View, Text, Image, FlatList, TouchableOpacity, StyleSheet } from 'react-native';

const habilidades = [
  { id: '1', nombre: 'TypeScript' },
  { id: '2', nombre: 'React' },
  { id: '3', nombre: 'Django' },
  { id: '4', nombre: 'Solidity' },
];

export default function App() {
  return (
    <View style={styles.container}>
      <Image
        source={{ uri: 'https://avatars.githubusercontent.com/u/1' }}
        style={styles.avatar}
      />
      <Text style={styles.nombre}>Tu Nombre</Text>
      <Text style={styles.bio}>Full Stack Developer</Text>

      <FlatList
        data={habilidades}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.skill}>
            <Text>{item.nombre}</Text>
          </View>
        )}
      />

      <TouchableOpacity style={styles.boton} onPress={() => alert('Hola!')}>
        <Text style={styles.botonTexto}>Contactar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 20, backgroundColor: '#fff' },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 12 },
  nombre: { fontSize: 22, fontWeight: 'bold' },
  bio: { color: '#666', marginBottom: 16 },
  skill: { backgroundColor: '#e0e0e0', padding: 8, borderRadius: 8, margin: 4 },
  boton: { backgroundColor: '#6200ee', padding: 14, borderRadius: 8, marginTop: 20 },
  botonTexto: { color: '#fff', fontWeight: 'bold' },
});
```

---

## Recursos clave (para consultar offline después de descargar)
- Documentación oficial RN: https://reactnative.dev/docs/components-and-apis
- Expo docs: https://docs.expo.dev
- Lista completa de props de StyleSheet: https://reactnative.dev/docs/view-style-props
