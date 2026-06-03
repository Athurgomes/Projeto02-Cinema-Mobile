import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Loading } from '../components/Loading';
import { EmptyState } from '../components/EmptyState';
import { catalogApi } from '../api/catalog.api';
import { getApiErrorMessage } from '../api/client';
import { ISessao } from '../types';
import { RootStackParamList } from '../navigation/types';
import { colors, formatBRL, formatDateTime, radius, spacing } from '../theme';

export function SessoesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SessoesFilme'>>();
  const filmeFiltro = route.params?.filme; // presente apenas quando vem da tela de filmes

  const [sessoes, setSessoes] = useState<ISessao[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await catalogApi.sessoes();
      const filtradas = filmeFiltro ? data.filter((s) => s.filmeId === filmeFiltro.id) : data;
      // ordena por data/horário
      filtradas.sort((a, b) => new Date(a.dataHorario).getTime() - new Date(b.dataHorario).getTime());
      setSessoes(filtradas);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filmeFiltro]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) return <Screen><Loading message="Carregando sessões..." /></Screen>;

  return (
    <Screen padded={false}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>{filmeFiltro ? filmeFiltro.titulo : 'Sessões'}</Text>
        <Text style={styles.count}>{sessoes.length} sessões</Text>
      </View>
      <FlatList
        data={sessoes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          error ? (
            <EmptyState icon="cloud-offline-outline" title="Erro ao carregar" subtitle={error} />
          ) : (
            <EmptyState icon="calendar-outline" title="Nenhuma sessão disponível" />
          )
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Assentos', { sessao: item })}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.title} numberOfLines={1}>{item.filme?.titulo ?? `Filme #${item.filmeId}`}</Text>
              <View style={styles.price}>
                <Text style={styles.priceText}>{formatBRL(item.valorIngresso)}</Text>
              </View>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={15} color={colors.gold} />
              <Text style={styles.meta}>{formatDateTime(item.dataHorario)}</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={15} color={colors.gold} />
              <Text style={styles.meta}>{item.sala?.numero ?? `Sala #${item.salaId}`}</Text>
            </View>
            <View style={styles.cta}>
              <Text style={styles.ctaText}>Comprar ingresso</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.primary} />
            </View>
          </TouchableOpacity>
        )}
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
    paddingBottom: spacing.xs,
  },
  heading: { color: colors.text, fontSize: 24, fontWeight: '800', flex: 1 },
  count: { color: colors.textMuted, fontSize: 13, marginLeft: spacing.sm },
  list: { padding: spacing.md, paddingTop: spacing.sm, gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  title: { color: colors.text, fontSize: 16, fontWeight: '700', flex: 1, marginRight: spacing.sm },
  price: { backgroundColor: colors.surface2, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  priceText: { color: colors.success, fontWeight: '800', fontSize: 13 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  meta: { color: colors.textMuted, fontSize: 14 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  ctaText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
});
