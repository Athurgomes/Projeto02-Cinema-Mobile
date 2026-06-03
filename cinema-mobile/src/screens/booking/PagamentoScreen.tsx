import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { pedidosApi } from '../../api/pedidos.api';
import { getApiErrorMessage } from '../../api/client';
import { saveTicketLocal } from '../../db/localTickets';
import { useAuth } from '../../context/AuthContext';
import { RootStackParamList } from '../../navigation/types';
import { colors, formatBRL, formatDateTime, radius, spacing } from '../../theme';

const FORMAS: { id: string; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'PIX', label: 'PIX', icon: 'qr-code-outline' },
  { id: 'Cartão de Crédito', label: 'Cartão de Crédito', icon: 'card-outline' },
  { id: 'Cartão de Débito', label: 'Cartão de Débito', icon: 'card' },
  { id: 'Dinheiro', label: 'Dinheiro', icon: 'cash-outline' },
];

export function PagamentoScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Pagamento'>>();
  const { user } = useAuth();
  const { sessao, assentos, lanchesSelecionados } = route.params;

  const [forma, setForma] = useState<string>('PIX');
  const [loading, setLoading] = useState(false);

  const valorBase = sessao.valorIngresso;
  const precoAssento = (tipo: string) => (tipo === 'Meia' ? Math.round(valorBase * 0.5 * 100) / 100 : valorBase);
  const totalIngressos = assentos.reduce((acc, a) => acc + precoAssento(a.tipo), 0);
  const totalLanches = lanchesSelecionados.reduce((acc, l) => acc + l.preco, 0);
  const total = Math.round((totalIngressos + totalLanches) * 100) / 100;

  async function pagar() {
    setLoading(true);
    try {
      const pedido = await pedidosApi.checkout({
        sessaoId: sessao.id,
        assentos,
        lanchesIds: lanchesSelecionados.map((l) => l.id),
        formaPagamento: forma,
      });
      // Salva o comprovante no banco LOCAL (offline-first). Falha aqui NÃO bloqueia:
      // a compra já foi concluída no servidor e o "Meus Ingressos" recupera via sync.
      try {
        if (user) await saveTicketLocal(pedido, user.id);
      } catch (err) {
        console.warn('Não foi possível salvar o ingresso localmente:', err);
      }
      navigation.replace('Comprovante', { pedido, novaCompra: true });
    } catch (e) {
      Alert.alert('Pagamento não concluído', getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Resumo */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Resumo do pedido</Text>
          <Text style={styles.movie}>{sessao.filme?.titulo ?? `Filme #${sessao.filmeId}`}</Text>
          <View style={styles.line}>
            <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
            <Text style={styles.lineText}>{formatDateTime(sessao.dataHorario)}</Text>
          </View>
          <View style={styles.line}>
            <Ionicons name="location-outline" size={14} color={colors.textMuted} />
            <Text style={styles.lineText}>{sessao.sala?.numero ?? `Sala #${sessao.salaId}`}</Text>
          </View>

          <View style={styles.divider} />
          {assentos.map((a) => (
            <View key={a.assento} style={styles.itemRow}>
              <Text style={styles.itemName}>Assento {a.assento} · {a.tipo}</Text>
              <Text style={styles.itemValue}>{formatBRL(precoAssento(a.tipo))}</Text>
            </View>
          ))}
          {lanchesSelecionados.map((l) => (
            <View key={l.id} style={styles.itemRow}>
              <Text style={styles.itemName}>{l.nome}</Text>
              <Text style={styles.itemValue}>{formatBRL(l.preco)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.itemRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatBRL(total)}</Text>
          </View>
        </View>

        {/* Forma de pagamento */}
        <Text style={styles.sectionTitle}>Forma de pagamento</Text>
        {FORMAS.map((f) => {
          const sel = forma === f.id;
          return (
            <TouchableOpacity key={f.id} style={[styles.payRow, sel && styles.payRowSel]} onPress={() => setForma(f.id)} activeOpacity={0.8}>
              <Ionicons name={f.icon} size={22} color={sel ? colors.primary : colors.textMuted} />
              <Text style={[styles.payLabel, sel && styles.payLabelSel]}>{f.label}</Text>
              <Ionicons name={sel ? 'radio-button-on' : 'radio-button-off'} size={22} color={sel ? colors.primary : colors.textMuted} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Button title={loading ? 'Processando pagamento...' : `Pagar ${formatBRL(total)}`} onPress={pagar} loading={loading} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.md, paddingBottom: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  cardTitle: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  movie: { color: colors.text, fontSize: 18, fontWeight: '800', marginTop: spacing.sm },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  lineText: { color: colors.textMuted, fontSize: 14 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  itemName: { color: colors.text, fontSize: 14 },
  itemValue: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
  totalLabel: { color: colors.text, fontSize: 16, fontWeight: '800' },
  totalValue: { color: colors.success, fontSize: 20, fontWeight: '800' },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: spacing.lg, marginBottom: spacing.sm },
  payRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  payRowSel: { borderColor: colors.primary },
  payLabel: { flex: 1, color: colors.textMuted, fontSize: 15, fontWeight: '600' },
  payLabelSel: { color: colors.text },
  footer: { padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
});
