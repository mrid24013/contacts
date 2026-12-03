import { Contact, requestPermissionsAsync } from 'expo-contacts';
import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Button,
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function ContactRow({ item }) {
  const swipeableRef = useRef(null);

  const handleRowPress = () => {
    impactAsync(ImpactFeedbackStyle.Light);
  };

  const handleOpenDetail = () => {
    impactAsync(ImpactFeedbackStyle.Light);
    swipeableRef.current.close();

    router.push({
      pathname: '/detail',
      params: {
        name: item.name,
        phone: item.phone,
        email: item.email,
      },
    });
  };

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      renderRightActions={() => (
        <Pressable style={styles.detailButton} onPress={handleOpenDetail}>
          <Text style={styles.detailButtonText}>Ver detalle</Text>
        </Pressable>
      )}
    >
      <Pressable
        onPress={handleRowPress}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <Text style={styles.rowText}>{item.name}</Text>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

export default function ContactsScreen() {
  const insets = useSafeAreaInsets();
  const [permissionGranted, setPermissionGranted] = useState(null);
  const [contacts, setContacts] = useState([]);

  const loadContacts = async () => {
    try {
      const { status } = await requestPermissionsAsync();
      const granted = status === 'granted';
      setPermissionGranted(granted);

      if (!granted) {
        return;
      }

      const rawList = await Contact.getAll();

      const formatted = await Promise.all(
        (rawList || []).map(async (item, index) => {
          const [fullName, phones, emails] = await Promise.all([
            item.getFullName().catch(() => null),
            item.getPhones().catch(() => []),
            item.getEmails().catch(() => []),
          ]);

          const resolvedName = fullName;

          return {
            id: String(item.id ?? index),
            name: String(resolvedName),
            phone: phones?.[0]?.number,
            email: emails?.[0]?.email || 'Sin correo',
          };
        })
      );

      const validContacts = formatted
        .filter((c) => c.name !== '')
        .sort((a, b) => a.name.localeCompare(b.name));

      setContacts(validContacts);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  if (!permissionGranted) {
    return (
      <View style={[styles.center, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={styles.title}>Permiso necesario</Text>
        <Text style={styles.message}>
          Se necesitan permisos para mostrar datos de los contactos.
        </Text>
        <Button title="Pedir permisos" onPress={loadContacts} />
        <Button title="Abrir ajustes" onPress={() => Linking.openSettings()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={contacts}
        keyExtractor={(item, index) => String(item.id ?? index)}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        renderItem={({ item }) => <ContactRow item={item} />}
        ListEmptyComponent={
          <Text style={styles.empty}>No se encontraron contactos.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: 'bold' },
  message: { fontSize: 15, textAlign: 'center', color: '#444' },
  hint: { color: '#555' },
  error: { color: '#dc2626', textAlign: 'center' },
  empty: { padding: 24, textAlign: 'center', color: '#777' },
  row: { backgroundColor: '#fff', padding: 18, borderBottomWidth: 1, borderColor: '#eee' },
  rowPressed: { backgroundColor: '#f3f4f6' },
  rowText: { fontSize: 18 },
  detailButton: { backgroundColor: '#2563eb', justifyContent: 'center', paddingHorizontal: 24 },
  detailButtonText: { color: '#fff', fontWeight: 'bold' },
});