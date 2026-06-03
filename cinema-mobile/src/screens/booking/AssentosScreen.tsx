import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../../components/Screen';
import { Loading } from '../../components/Loading';
import { Button } from '../../components/Button';
import { catalogApi } from '../../api/catalog.api';
import { getApiErrorMessage } from '../../api/client';
import { AssentoSelecionado, IAssentosMap } from '../../types';
import { RootStackParamList } from '../../navigation/types';
import { colors, formatBRL, radius, spacing } from '../../theme';

const COLS = 8; // assentos por fileira

function seatLabel(index: number): string {
  const row = Math.floor(index / COLS);
  const col = (index % COLS) + 1;
  return `${String.fromCharCode(65 + row)}${col}`;
}

export function AssentosScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Assentos'>>();
  const { sessao } = route.params;

  const [mapa, setMapa] = useState<IAssentosMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selecionados, setSelecionados] = useState<AssentoSelecionado[]>([]);

  const load = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await catalogApi.assentos(sessao.id);
      setMapa(data);
      setSelecionados([]); // recomeça a seleção ao reabrir (assentos podem ter mudado)
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [sessao.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const ocupadosSet = useMemo(() => new Set(mapa?.ocupados ?? []), [mapa]);
  const valorBase = mapa?.valorIngresso ?? sessao.valorIngresso;

  function precoAssento(tipo: AssentoSelecionado['tipo']): number {
    return tipo === 'Meia' ? Math.round(valorBase * 0.5 * 100) / 100 : valorBase;
  }
  const total = selecionados.reduce((acc, s) => acc + precoAssento(s.tipo), 0);

  function isSelected(label: string): boolean {
    return selecionados.some((s) => s.assento === label);
  }

  function toggleSeat(label: string) {
    if (ocupadosSet.has(label)) return;
    setSelecionados((prev) =>
      prev.some((s) => s.assento === label)
        ? prev.filter((s) => s.assento !== label)
        : [...prev, { assento: label, tipo: 'Inteira' }],
    );
  }

  function setTipo(label: string, tipo: AssentoSelecionado['tipo']) {
    setSelecionados((prev) => prev.map((s) => (s.assento === label ? { ...s, tipo } : s)));
  }

  function continuar() {
    navigation.navigate('Lanches', { sessao, assentos: selecionados });
  }

  if (loading) return <Screen><Loading message="Carregando assentos..." /></Screen>;
  if (error || !mapa) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.errorText}>{error ?? 'Erro ao carregar assentos.'}</Text>
          <Button title="Tentar novamente" onPress={load} variant="outline" style={{ marginTop: spacing.md }} />
        </View>
      </Screen>
    );
  }

  const totalAssentos = mapa.capacidade;
  const rows = Math.ceil(totalAssentos / COLS);

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.movie}>{sessao.filme?.titulo ?? `Filme #${sessao.filmeId}`}</Text>
        <Text style={styles.sub}>{sessao.sala?.numero ?? `Sala #${sessao.salaId}`} · {valorBase ? formatBRL(valorBase) : ''}</Text>

        {/* TELA */}
        <View style={styles.screenBar}>
          <Text style={styles.screenText}>TELA</Text>
        </View>

        {/* Mapa de assentos */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gridWrap}>
          <View>
            {Array.from({ length: rows }).map((_, r) => (
              <View key={r} style={styles.row}>
                <Text style={styles.rowLabel}>{String.fromCharCode(65 + r)}</Text>
                {Array.from({ length: COLS }).map((__, c) => {
                  const index = r * COLS + c;
                  if (index >= totalAssentos) return <View key={c} style={styles.seatPlaceholder} />;
                  const label = seatLabel(index);
                  const ocupado = ocupadosSet.has(label);
                  const selecionado = isSelected(label);
                  return (
                    <TouchableOpacity
                      key={c}
                      activeOpacity={ocupado ? 1 : 0.7}
                      onPress={() => toggleSeat(label)}
                      style={[
                        styles.seat,
                        ocupado && styles.seatTaken,
                        selecionado && styles.seatSelected,
                      ]}
                    >
                      <Text style={[styles.seatText, (ocupado || selecionado) && styles.seatTextActive]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Legenda */}
        <View style={styles.legend}>
          <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: colors.seatFree, borderColor: colors.border }]} /><Text style={styles.legendText}>Livre</Text></View>
          <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: colors.seatSelected }]} /><Text style={styles.legendText}>Selecionado</Text></View>
          <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: colors.seatTaken }]} /><Text style={styles.legendText}>Ocupado</Text></View>
        </View>

        {/* Seleção atual com tipo por assento */}
        {selecionados.length > 0 && (
          <View style={styles.selBox}>
            <Text style={styles.selTitle}>Seus assentos</Text>
            {selecionados.map((s) => (
              <View key={s.assento} style={styles.selRow}>
                <Text style={styles.selSeat}>{s.assento}</Text>
                <View style={styles.toggle}>
                  {(['Inteira', 'Meia'] as const).map((t) => (
                    <TouchableOpacity
                      key={t}
                      onPress={() => setTipo(s.assento, t)}
                      style={[styles.toggleBtn, s.tipo === t && styles.toggleBtnActive]}
                    >
                      <Text style={[styles.toggleText, s.tipo === t && styles.toggleTextActive]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.selPrice}>{formatBRL(precoAssento(s.tipo))}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Rodapé fixo */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>{selecionados.length} assento(s)</Text>
          <Text style={styles.footerTotal}>{formatBRL(total)}</Text>
        </View>
        <Button
          title="Continuar"
          onPress={continuar}
          disabled={selecionados.length === 0}
          style={{ flex: 1, marginLeft: spacing.md }}
        />
      </View>
    </Screen>
  );
}

const SEAT = 36;
const styles = StyleSheet.create({
  scroll: { padding: spacing.md, paddingBottom: spacing.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  errorText: { color: colors.danger, textAlign: 'center' },
  movie: { color: colors.text, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  sub: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 2 },
  screenBar: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    height: 28,
    borderTopLeftRadius: 60,
    borderTopRightRadius: 60,
    backgroundColor: colors.surface2,
    borderTopWidth: 2,
    borderTopColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenText: { color: colors.textMuted, fontSize: 12, letterSpacing: 6, fontWeight: '700' },
  gridWrap: { paddingVertical: spacing.sm, alignItems: 'center', minWidth: '100%', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  rowLabel: { color: colors.textMuted, width: 16, fontSize: 12, fontWeight: '700' },
  seat: {
    width: SEAT,
    height: SEAT,
    borderRadius: 6,
    backgroundColor: colors.seatFree,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 3,
  },
  seatPlaceholder: { width: SEAT, height: SEAT, marginHorizontal: 3 },
  seatTaken: { backgroundColor: colors.seatTaken, borderColor: colors.seatTaken },
  seatSelected: { backgroundColor: colors.seatSelected, borderColor: colors.seatSelected },
  seatText: { color: colors.textMuted, fontSize: 9, fontWeight: '700' },
  seatTextActive: { color: '#fff' },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 14, height: 14, borderRadius: 4, borderWidth: 1, borderColor: 'transparent' },
  legendText: { color: colors.textMuted, fontSize: 12 },
  selBox: {
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selTitle: { color: colors.text, fontWeight: '800', marginBottom: spacing.sm, fontSize: 15 },
  selRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  selSeat: { color: colors.text, fontWeight: '800', width: 36, fontSize: 15 },
  toggle: { flexDirection: 'row', backgroundColor: colors.surface2, borderRadius: radius.sm, padding: 2 },
  toggleBtn: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.sm },
  toggleBtnActive: { backgroundColor: colors.primary },
  toggleText: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  toggleTextActive: { color: '#fff' },
  selPrice: { color: colors.success, fontWeight: '800', width: 80, textAlign: 'right', fontSize: 13 },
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
