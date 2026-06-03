import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { countLocalTickets } from '../db/localTickets';
import { API_URL } from '../config';
import { colors, radius, spacing } from '../theme';

export function PerfilScreen() {
  const { user, signOut } = useAuth();
  const [localCount, setLocalCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (user) countLocalTickets(user.id).then(setLocalCount).catch(() => {});
    }, [user]),
  );

  function confirmarSaida() {
    Alert.alert('Sair', 'Deseja realmente sair da conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => signOut() },
    ]);
  }

  const initials = (user?.name ?? user?.email ?? '?').trim().charAt(0).toUpperCase();

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.name ?? 'Usuário'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.card}>
        <Row icon="ticket-outline" label="Ingressos salvos no dispositivo" value={String(localCount)} />
        <View style={styles.divider} />
        <Row icon="server-outline" label="Servidor" value={API_URL} />
        <View style={styles.divider} />
        <Row icon="shield-checkmark-outline" label="Autenticação" value="JWT ativo" />
      </View>

      <View style={{ flex: 1 }} />
      <Button title="Sair da conta" variant="outline" onPress={confirmarSaida} />
      <Text style={styles.version}>CinePUC · Prova 2 · v1.0</Text>
    </Screen>
  );
}

function Row({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={colors.gold} />
      <View style={styles.rowInfo}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.xl },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 34, fontWeight: '800' },
  name: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: spacing.md },
  email: { color: colors.textMuted, fontSize: 14, marginTop: 2 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  rowInfo: { flex: 1 },
  rowLabel: { color: colors.textMuted, fontSize: 12 },
  rowValue: { color: colors.text, fontSize: 15, fontWeight: '600', marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border },
  version: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: spacing.md },
});
