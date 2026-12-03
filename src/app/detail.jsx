import { setStringAsync } from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import {
  Alert,
  Button,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid,
  Vibration,
  View,
} from 'react-native';

export default function ContactDetailScreen() {
  const { name, phone, email } = useLocalSearchParams();
  const contactName = name;
  const contactPhone = phone;
  const contactEmail = email || 'Sin correo';

  const handleCopyEmail = async () => {
    Vibration.vibrate();
    if (contactEmail === 'Sin correo') {
      return;
    }

    await setStringAsync(String(contactEmail));

    if (Platform.OS === 'android') {
      ToastAndroid.show('Correo copiado', ToastAndroid.SHORT);
    }
  };

  const handleDelete = () => {
    Vibration.vibrate();
    Alert.alert('Aviso', 'No puedes borrar contactos');
  };

  return (
    <ScrollView>
      <View>
        <Text style={styles.label}>Nombre</Text>
        <Text style={styles.value}>{contactName}</Text>

        <Text style={styles.label}>Telefono</Text>
        <Text style={styles.value}>{contactPhone}</Text>

        <Text style={styles.label}>Correo</Text>
        <Text style={styles.value}>{contactEmail}</Text>
      </View>

      <Button title="Copiar correo" onPress={handleCopyEmail} />
      <Button title="Borrar contacto" color="#dc2626" onPress={handleDelete} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label: { fontWeight: 'bold', marginTop: 8, color: '#555' },
  value: { fontSize: 18 }
});