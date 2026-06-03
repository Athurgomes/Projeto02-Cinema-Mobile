import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Loading } from '../components/Loading';
import { EmptyState } from '../components/EmptyState';
import { catalogApi } from '../api/catalog.api';
import { getApiErrorMessage } from '../api/client';
import { IFilme } from '../types';
import { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme';

export function FilmesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [filmes, setFilmes] = useState<IFilme[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await catalogApi.filmes();
      setFilmes(data);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) return <Screen><Loading message="Carregando filmes..." /></Screen>;

  return (
    <Screen padded={false}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Em cartaz</Text>
        <Text style={styles.count}>{filmes.length} filmes</Text>
      </View>
      <FlatList
        data={filmes}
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
            <EmptyState icon="film-outline" title="Nenhum filme em cartaz" />
          )
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('SessoesFilme', { filme: item })}
          >
            <View style={styles.poster}>
              <Ionicons name="film" size={32} color={colors.primary} />
            </View>
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={2}>{item.titulo}</Text>
              <Text style={styles.genre}>{item.genero?.nome ?? 'Gênero'}</Text>
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                  <Text style={styles.meta}>{item.duracao} min</Text>
                </View>
                <View style={styles.classBadge}>
                  <Text style={styles.classText}>{item.classificacaoEtaria}</Text>
                </View>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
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
  heading: { color: colors.text, fontSize: 24, fontWeight: '800' },
  count: { color: colors.textMuted, fontSize: 13 },
  list: { padding: spacing.md, paddingTop: spacing.sm, gap: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  poster: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  info: { flex: 1 },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  genre: { color: colors.gold, fontSize: 13, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, gap: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  meta: { color: colors.textMuted, fontSize: 12 },
  classBadge: { backgroundColor: colors.surface2, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  classText: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
});
