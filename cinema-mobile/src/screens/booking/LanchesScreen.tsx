import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { Loading } from '../../components/Loading';
import { Button } from '../../components/Button';
import { catalogApi } from '../../api/catalog.api';
import { getApiErrorMessage } from '../../api/client';
import { ILancheCombo } from '../../types';
import { RootStackParamList } from '../../navigation/types';
import { colors, formatBRL, radius, spacing } from '../../theme';

export function LanchesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Lanches'>>();
  const { sessao, assentos } = route.params;

  const [lanches, setLanches] = useState<ILancheCombo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selecionados, setSelecionados] = useState<number[]>([]);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await catalogApi.lanches();
      setLanches(data);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  function toggle(id: number) {
    setSelecionados((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const lanchesSelecionados = lanches.filter((l) => selecionados.includes(l.id));
  const subtotal = lanchesSelecionados.reduce((acc, l) => acc + l.preco, 0);

  function continuar() {
    navigation.navigate('Pagamento', { sessao, assentos, lanchesSelecionados });
  }

  if (loading) return <Screen><Loading message="Carregando lanches..." /></Screen>;

  return (
    <Screen padded={false}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Lanches & Combos</Text>
        <Text style={styles.count}>opcional</Text>
      </View>
      <FlatList
        data={lanches}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>{error ?? 'Nenhum lanche disponível.'}</Text>}
        renderItem={({ item }) => {
          const sel = selecionados.includes(item.id);
          return (
            <TouchableOpacity style={[styles.card, sel && styles.cardSel]} activeOpacity={0.8} onPress={() => toggle(item.id)}>
              <View style={styles.icon}>
                <Ionicons name="fast-food-outline" size={24} color={sel ? '#fff' : colors.gold} />
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{item.nome}</Text>
                {item.descricao ? <Text style={styles.desc} numberOfLines={1}>{item.descricao}</Text> : null}
                <Text style={styles.price}>{formatBRL(item.preco)}</Text>
              </View>
              <Ionicons
                name={sel ? 'checkmark-circle' : 'add-circle-outline'}
                size={28}
                color={sel ? colors.success : colors.textMuted}
              />
            </TouchableOpacity>
          );
        }}
      />
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>{selecionados.length} item(ns)</Text>
          <Text style={styles.footerTotal}>{formatBRL(subtotal)}</Text>
        </View>
        <Button
          title={selecionados.length ? 'Continuar' : 'Pular e continuar'}
          onPress={continuar}
          style={{ flex: 1, marginLeft: spacing.md }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  heading: { color: colors.text, fontSize: 22, fontWeight: '800' },
  count: { color: colors.textMuted, fontSize: 13 },
  list: { padding: spacing.md, gap: spacing.sm },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardSel: { borderColor: colors.success },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  info: { flex: 1 },
  name: { color: colors.text, fontSize: 15, fontWeight: '700' },
  desc: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  price: { color: colors.success, fontWeight: '800', marginTop: 4 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  footerLabel: { color: colors.textMuted, fontSize: 12 },
  footerTotal: { color: colors.text, fontSize: 20, fontWeight: '800' },
});
