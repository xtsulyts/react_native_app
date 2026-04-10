# FASE 3 — APIs REST, Hooks Intermedios y Estilos Globales

> **Objetivo:** Consumir APIs reales, dominar los hooks más usados en RN y organizar estilos globales con Context.
> **Tu base previa:** fetch/axios, useEffect, useReducer, Context API — conceptos conocidos. Foco en aplicación específica a RN y patrones de arquitectura mobile.

---

## 1. Consumo de APIs REST en React Native

### Fetch en RN — igual que en web
```tsx
const [peliculas, setPeliculas] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  const fetchPeliculas = async () => {
    setLoading(true);
    try {
      const res = await fetch('https://api.themoviedb.org/3/movie/popular?api_key=TU_KEY');
      const data = await res.json();
      setPeliculas(data.results);
    } catch (e) {
      setError('Error al cargar películas');
    } finally {
      setLoading(false);
    }
  };
  fetchPeliculas();
}, []);
```

### Renderizado con estados de carga

```tsx
import { ActivityIndicator, FlatList, Text, View } from 'react-native';

if (loading) return <ActivityIndicator size="large" color="#6200ee" />;
if (error) return <Text>{error}</Text>;

return (
  <FlatList
    data={peliculas}
    keyExtractor={(item) => item.id.toString()}
    renderItem={({ item }) => <PeliculaCard pelicula={item} />}
  />
);
```

### Proyecto TMDB — The Movie Database

TMDB es una API pública ideal para practicar. Requiere registro gratuito en themoviedb.org.

**Endpoints principales:**
```
GET /movie/popular          — películas populares
GET /movie/{id}             — detalle de una película
GET /search/movie?query=X   — buscar películas
GET /genre/movie/list       — lista de géneros
```

**URL base:** `https://api.themoviedb.org/3`
**Imágenes:** `https://image.tmdb.org/t/p/w500{poster_path}`

**Estructura del proyecto TMDB sugerida:**
```
tmdb-app/
├── App.tsx
├── types/
│   ├── navigation.ts
│   └── tmdb.ts           // interfaces de la API
├── services/
│   └── tmdbApi.ts        // funciones de fetch
├── hooks/
│   └── usePeliculas.ts   // custom hook
├── components/
│   └── PeliculaCard.tsx
└── screens/
    ├── Home.tsx
    └── Detalle.tsx
```

**services/tmdbApi.ts:**
```tsx
const API_KEY = 'tu_api_key';
const BASE_URL = 'https://api.themoviedb.org/3';
export const IMG_URL = 'https://image.tmdb.org/t/p/w500';

export const getPeliculasPopulares = async () => {
  const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=es-ES`);
  if (!res.ok) throw new Error('Error al cargar películas');
  return res.json();
};

export const getPeliculaDetalle = async (id: number) => {
  const res = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=es-ES`);
  if (!res.ok) throw new Error('Error al cargar detalle');
  return res.json();
};
```

**types/tmdb.ts:**
```tsx
export interface Pelicula {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  vote_average: number;
  release_date: string;
}

export interface TMDBResponse {
  results: Pelicula[];
  total_pages: number;
  page: number;
}
```

---

## 2. useEffect Profundo en React Native

### Dependencias — repaso de comportamiento

```tsx
// Sin dependencias — corre en CADA render (peligroso)
useEffect(() => { ... });

// Array vacío — corre UNA vez al montar (como componentDidMount)
useEffect(() => { ... }, []);

// Con dependencias — corre cuando cambian esos valores
useEffect(() => { ... }, [id, filtro]);
```

### Cleanup — importante en mobile

En mobile el usuario navega constantemente entre pantallas. Sin cleanup podés tener memory leaks o actualizar estado de componentes desmontados.

```tsx
useEffect(() => {
  let cancelado = false;

  const fetchData = async () => {
    const data = await getPeliculasPopulares();
    if (!cancelado) setPeliculas(data.results);  // solo si el componente sigue montado
  };

  fetchData();

  return () => {
    cancelado = true;  // cleanup: cancela la actualización si se desmonta
  };
}, []);
```

### useEffect con suscripciones (sensores, geolocalización)

```tsx
useEffect(() => {
  const subscription = algúnServicio.subscribe((data) => {
    setState(data);
  });

  return () => subscription.remove();  // SIEMPRE limpiar suscripciones
}, []);
```

---

## 3. useReducer en React Native

### Cuándo usar useReducer vs useState

| Situación | Usar |
|---|---|
| 1-2 valores simples | `useState` |
| Múltiples valores relacionados | `useReducer` |
| Lógica compleja de actualización | `useReducer` |
| Estado del carrito, formularios complejos | `useReducer` |

### Ejemplo — carrito de compras

```tsx
// types/carrito.ts
interface Producto {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
}

type Estado = {
  items: Producto[];
  total: number;
};

type Accion =
  | { type: 'AGREGAR'; payload: Producto }
  | { type: 'QUITAR'; payload: number }  // payload = id
  | { type: 'LIMPIAR' };

// reducer.ts
function carritoReducer(estado: Estado, accion: Accion): Estado {
  switch (accion.type) {
    case 'AGREGAR':
      const existe = estado.items.find(i => i.id === accion.payload.id);
      if (existe) {
        return {
          ...estado,
          items: estado.items.map(i =>
            i.id === accion.payload.id ? { ...i, cantidad: i.cantidad + 1 } : i
          ),
        };
      }
      return { ...estado, items: [...estado.items, { ...accion.payload, cantidad: 1 }] };

    case 'QUITAR':
      return {
        ...estado,
        items: estado.items.filter(i => i.id !== accion.payload),
      };

    case 'LIMPIAR':
      return { items: [], total: 0 };

    default:
      return estado;
  }
}

// Uso en componente
const [carrito, dispatch] = useReducer(carritoReducer, { items: [], total: 0 });

dispatch({ type: 'AGREGAR', payload: producto });
dispatch({ type: 'QUITAR', payload: 3 });
```

---

## 4. Custom Hooks en React Native

Los custom hooks son la forma de extraer lógica reutilizable. En RN son especialmente útiles porque encapsulan lógica de fetch, permisos, sensores, etc.

### Patrón base

```tsx
// hooks/useFetch.ts
import { useState, useEffect } from 'react';

interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useFetch<T>(url: string): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trigger, setTrigger] = useState(0);

  useEffect(() => {
    let cancelado = false;
    setLoading(true);

    fetch(url)
      .then(res => res.json())
      .then(json => { if (!cancelado) setData(json); })
      .catch(e => { if (!cancelado) setError(e.message); })
      .finally(() => { if (!cancelado) setLoading(false); });

    return () => { cancelado = true; };
  }, [url, trigger]);

  return { data, loading, error, refetch: () => setTrigger(t => t + 1) };
}
```

### Custom hook para TMDB

```tsx
// hooks/usePeliculas.ts
import { useState, useEffect } from 'react';
import { getPeliculasPopulares } from '../services/tmdbApi';
import { Pelicula } from '../types/tmdb';

export function usePeliculas() {
  const [peliculas, setPeliculas] = useState<Pelicula[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPeliculasPopulares();
      setPeliculas(data.results);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  return { peliculas, loading, error, recargar: cargar };
}

// Uso en componente — limpio y simple
export default function Home() {
  const { peliculas, loading, error, recargar } = usePeliculas();
  // ...
}
```

---

## 5. Context API y Theming Global

### Context para tema (dark/light mode)

```tsx
// context/ThemeContext.tsx
import { createContext, useContext, useState } from 'react';

const coloresClaro = {
  background: '#ffffff',
  surface: '#f5f5f5',
  primary: '#6200ee',
  text: '#000000',
  textSecundario: '#666666',
};

const coloresOscuro = {
  background: '#121212',
  surface: '#1e1e1e',
  primary: '#bb86fc',
  text: '#ffffff',
  textSecundario: '#aaaaaa',
};

type Tema = typeof coloresClaro;

interface ThemeContextType {
  colores: Tema;
  isDark: boolean;
  toggleTema: () => void;
}

const ThemeContext = createContext<ThemeContextType>({} as ThemeContextType);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  return (
    <ThemeContext.Provider value={{
      colores: isDark ? coloresOscuro : coloresClaro,
      isDark,
      toggleTema: () => setIsDark(prev => !prev),
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Hook personalizado para usarlo fácil
export const useTema = () => useContext(ThemeContext);
```

```tsx
// App.tsx — envolver la app con el provider
import { ThemeProvider } from './context/ThemeContext';
import { NavigationContainer } from '@react-navigation/native';

export default function App() {
  return (
    <ThemeProvider>
      <NavigationContainer>
        {/* ... */}
      </NavigationContainer>
    </ThemeProvider>
  );
}
```

```tsx
// Uso en cualquier componente
import { useTema } from '../context/ThemeContext';

export default function Home() {
  const { colores, isDark, toggleTema } = useTema();

  return (
    <View style={{ flex: 1, backgroundColor: colores.background }}>
      <Text style={{ color: colores.text }}>Hola!</Text>
      <TouchableOpacity onPress={toggleTema}>
        <Text>{isDark ? 'Modo claro' : 'Modo oscuro'}</Text>
      </TouchableOpacity>
    </View>
  );
}
```

### Organización de estilos recomendada

```
src/
├── theme/
│   ├── colors.ts        // paletas de colores
│   ├── typography.ts    // tamaños de fuente, pesos
│   ├── spacing.ts       // constantes de espaciado (8, 16, 24...)
│   └── index.ts         // re-exporta todo
```

```tsx
// theme/spacing.ts
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// theme/typography.ts
export const typography = {
  h1: { fontSize: 32, fontWeight: 'bold' as const },
  h2: { fontSize: 24, fontWeight: 'bold' as const },
  body: { fontSize: 16 },
  caption: { fontSize: 12, color: '#666' },
};

// Uso
import { spacing, typography } from '../theme';

const styles = StyleSheet.create({
  titulo: { ...typography.h1, marginBottom: spacing.md },
});
```

---

## Ejercicio práctico Fase 3 — App TMDB

Construir la app completa de películas:

1. **Home:** Lista de películas populares con FlatList, imagen del poster, título y rating
2. **Detalle:** Al presionar una película navega al detalle con descripción completa
3. **Buscador:** Input de búsqueda que filtra películas
4. **Tema:** Botón para cambiar entre modo claro y oscuro

**Checklist:**
- [ ] Servicio TMDB en `services/tmdbApi.ts`
- [ ] Custom hook `usePeliculas` en `hooks/`
- [ ] Tipos TypeScript en `types/tmdb.ts`
- [ ] Context de tema en `context/ThemeContext.tsx`
- [ ] Estados de loading/error con ActivityIndicator
- [ ] FlatList con keyExtractor
- [ ] Navegación Stack con params tipados

---

## Puntos clave a recordar
- `onChangeText` devuelve el string directo, no el event
- Siempre cancelar fetches en el cleanup de useEffect
- Custom hooks = extraer lógica de fetch/estado de los componentes
- Context para estado global (tema, usuario autenticado)
- Organizar estilos en `theme/` para reutilizar en toda la app
