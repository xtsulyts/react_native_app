import { View, Text, FlatList, StyleSheet } from 'react-native';
import Avatar from './components/Avatar';
import ContactButton from './components/ContactButton';
import SkillBadge from './components/SkillBadge';

const habilidades = [
  { id: '1', nombre: 'TypeScript' },
  { id: '2', nombre: 'React' },
  { id: '3', nombre: 'Django' },
  { id: '4', nombre: 'Solidity' },
];

export default function App() {
  return (
    <View style={styles.container}>
      <Avatar uri="https://avatars.githubusercontent.com/u/1" size={100} />
      <Text style={styles.nombre}>Walter</Text>
      <Text style={styles.bio}>Full Stack Developer</Text>

      <FlatList
        data={habilidades}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SkillBadge nombre={item.nombre} />}
      />

      <ContactButton onPress={() => alert('Hola!')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 20, backgroundColor: '#fff' },
  nombre: { fontSize: 22, fontWeight: 'bold' },
  bio: { color: '#666', marginBottom: 16 },
});

//root: npx expo start --tunnel
