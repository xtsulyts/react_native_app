import { View, Text, StyleSheet } from 'react-native';

type Props = {
  nombre: string;
};

export default function SkillBadge({ nombre }: Props) {
  return (
    <View style={styles.skill}>
      <Text>{nombre}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  skill: { backgroundColor: '#e0e0e0', padding: 8, borderRadius: 8, margin: 4 },
});
