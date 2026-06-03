import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { Button } from '../../components/Button';
import { RootStackParamList } from '../../navigation/types';
import { colors, formatBRL, formatDateTime, radius, spacing } from '../../theme';

export function ComprovanteScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Comprovante'>>();
  const { pedido, novaCompra } = route.params;

  const primeira = pedido.ingressos?.[0];
  const sessao = primeira?.sessao;
  const codigo = `CINE-${String(pedido.id).padStart(6, '0')}`;

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {novaCompra && (
          <View style={styles.successBox}>
            <Ionicons name="checkmark-circle" size={48} color={colors.success} />
            <Text style={styles.successTitle}>Pagamento aprovado!</Text>
            <Text style={styles.successSub}>Seu ingresso foi emitido e salvo no dispositivo.</Text>
          </View>
        )}

        {/* Ticket */}
        <View style={styles.ticket}>
          <View style={styles.ticketHeader}>
            <Ionicons name="film" size={22} color={colors.primary} />
            <Text style={styles.ticketBrand}>CinePUC</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{pedido.status ?? 'PAGO'}</Text>
            </View>
          </View>

          <Text style={styles.movie}>{sessao?.filme?.titulo ?? 'Filme'}</Text>

          <View style={styles.infoGrid}>
            <Info label="Data e horário" value={sessao ? formatDateTime(sessao.dataHorario) : '-'} />
            <Info label="Sala" value={sessao?.sala?.numero ?? '-'} />
          </View>

          <View style={styles.dashed} />

          <Text style={styles.sectionLabel}>Assentos</Text>
          {pedido.ingressos?.map((ing) => (
            <View key={ing.id} style={styles.row}>
              <Text style={styles.rowName}>
                {ing.assento ? `Assento ${ing.assento}` : 'Ingresso'} · {ing.tipo}
              </Text>
              <Text style={styles.rowValue}>{formatBRL(ing.valorPago)}</Text>
            </View>
          ))}

          {pedido.lanches && pedido.lanches.length > 0 && (
            <>
              <Text style={[styles.sectionLabel, { marginTop: spacing.md }]}>Lanches</Text>
              {pedido.lanches.map((l) => (
                <View key={l.id} style={styles.row}>
                  <Text style={styles.rowName}>{l.nome}</Text>
                  <Text style={styles.rowValue}>{formatBRL(l.preco)}</Text>
                </View>
              ))}
            </>
          )}

          <View style={styles.dashed} />

          <View style={styles.row}>
            <Text style={styles.rowName}>Pagamento</Text>
            <Text style={styles.rowValue}>{pedido.formaPagamento ?? '-'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.totalLabel}>Total pago</Text>
            <Text style={styles.totalValue}>{formatBRL(pedido.valorTotal)}</Text>
          </View>

          {/* Código / QR */}
          <View style={styles.qrBox}>
            <Ionicons name="qr-code" size={92} color={colors.text} />
            <Text style={styles.code}>{codigo}</Text>
            <Text style={styles.qrHint}>Apresente este código na entrada</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {novaCompra ? (
          <>
            <Button title="Ver meus ingressos" onPress={() => navigation.navigate('Tabs', { screen: 'MeusIngressos' } as any)} />
            <Button
              title="Voltar ao início"
              variant="ghost"
              onPress={() => navigation.navigate('Tabs', { screen: 'Filmes' } as any)}
              style={{ marginTop: spacing.sm }}
            />
          </>
        ) : (
          <Button title="Fechar" onPress={() => navigation.goBack()} />
        )}
      </View>
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoItem}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.md, paddingBottom: spacing.lg },
  successBox: { alignItems: 'center', marginBottom: spacing.md },
  successTitle: { color: colors.text, fontSize: 20, fontWeight: '800', marginTop: spacing.sm },
  successSub: { color: colors.textMuted, fontSize: 13, marginTop: 4, textAlign: 'center' },
  ticket: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  ticketHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ticketBrand: { color: colors.text, fontSize: 16, fontWeight: '800', flex: 1 },
  statusBadge: { backgroundColor: 'rgba(46,204,113,0.15)', borderRadius: 6, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  statusText: { color: colors.success, fontWeight: '800', fontSize: 12 },
  movie: { color: colors.text, fontSize: 22, fontWeight: '800', marginTop: spacing.md },
  infoGrid: { flexDirection: 'row', marginTop: spacing.md, gap: spacing.md },
  infoItem: { flex: 1 },
  infoLabel: { color: colors.textMuted, fontSize: 12 },
  infoValue: { color: colors.text, fontSize: 14, fontWeight: '700', marginTop: 2 },
  dashed: { borderBottomWidth: 1, borderColor: colors.border, borderStyle: 'dashed', marginVertical: spacing.md },
  sectionLabel: { color: colors.gold, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  rowName: { color: colors.text, fontSize: 14, flex: 1, marginRight: spacing.sm },
  rowValue: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
  totalLabel: { color: colors.text, fontSize: 16, fontWeight: '800' },
  totalValue: { color: colors.success, fontSize: 20, fontWeight: '800' },
  qrBox: { alignItems: 'center', marginTop: spacing.lg, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
  code: { color: colors.text, fontSize: 18, fontWeight: '800', letterSpacing: 3, marginTop: spacing.sm },
  qrHint: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  footer: { padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
});
