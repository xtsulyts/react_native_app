import { TouchableOpacity, Text, StyleSheet } from 'react-native';

type Props = {
  onPress: () => void;
  label?: string;
};

export default function ContactButton({ onPress, label = 'Contactar' }: Props) {
  return (
    <TouchableOpacity style={styles.boton} onPress={onPress}>
      <Text style={styles.texto}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  boton: { backgroundColor: '#6200ee', padding: 14, borderRadius: 8, marginTop: 20 },
  texto: { color: '#fff', fontWeight: 'bold' },
});
