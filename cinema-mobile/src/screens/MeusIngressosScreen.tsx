import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Loading } from '../components/Loading';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { syncTickets } from '../db/sync';
import { IPedido } from '../types';
import { RootStackParamList } from '../navigation/types';
import { colors, formatBRL, formatDateTime, radius, spacing } from '../theme';

export function MeusIngressosScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const [tickets, setTickets] = useState<IPedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [synced, setSynced] = useState(true);

  const sync = useCallback(async () => {
    if (!user) return;
    const res = await syncTickets(user.id);
    setTickets(res.tickets);
    setSynced(res.synced);
    setLoading(false);
    setRefreshing(false);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      sync();
    }, [sync]),
  );

  if (loading) return <Screen><Loading message="Sincronizando ingressos..." /></Screen>;

  return (
    <Screen padded={false}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Meus Ingressos</Text>
        <Text style={styles.count}>{tickets.length}</Text>
      </View>

      {/* Indicador de sincronização (DB Sync) */}
      <View style={[styles.syncBar, !synced && styles.syncBarOffline]}>
        <Ionicons
          name={synced ? 'cloud-done-outline' : 'cloud-offline-outline'}
          size={16}
          color={synced ? colors.success : colors.gold}
        />
        <Text style={[styles.syncText, { color: synced ? colors.success : colors.gold }]}>
          {synced ? 'Sincronizado com o servidor' : 'Modo offline · exibindo dados locais'}
        </Text>
      </View>

      <FlatList
        data={tickets}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              sync();
            }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="ticket-outline"
            title="Nenhum ingresso ainda"
            subtitle="Compre um ingresso na aba Sessões e ele aparecerá aqui."
          />
        }
        renderItem={({ item }) => {
          const sessao = item.ingressos?.[0]?.sessao;
          const assentos = (item.ingressos ?? []).map((i) => i.assento).filter(Boolean).join(', ');
          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Comprovante', { pedido: item, novaCompra: false })}
            >
              <View style={styles.cardLeft}>
                <Ionicons name="ticket" size={26} color={colors.primary} />
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.movie} numberOfLines={1}>{sessao?.filme?.titulo ?? `Pedido #${item.id}`}</Text>
                <Text style={styles.meta}>{sessao ? formatDateTime(sessao.dataHorario) : ''}</Text>
                <Text style={styles.meta}>
                  {item.ingressos?.length ?? 0} assento(s){assentos ? ` · ${assentos}` : ''}
                </Text>
                <View style={styles.cardFooter}>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>{item.status ?? 'PAGO'}</Text>
                  </View>
                  <Text style={styles.total}>{formatBRL(item.valorTotal)}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  heading: { color: colors.text, fontSize: 24, fontWeight: '800' },
  count: { color: colors.textMuted, fontSize: 15, fontWeight: '700' },
  syncBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  syncBarOffline: { borderColor: colors.gold },
  syncText: { fontSize: 12, fontWeight: '600' },
  list: { padding: spacing.md, gap: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardLeft: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  cardInfo: { flex: 1 },
  movie: { color: colors.text, fontSize: 16, fontWeight: '700' },
  meta: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  statusBadge: { backgroundColor: 'rgba(46,204,113,0.15)', borderRadius: 6, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  statusText: { color: colors.success, fontWeight: '800', fontSize: 11 },
  total: { color: colors.text, fontWeight: '800', fontSize: 15 },
});
