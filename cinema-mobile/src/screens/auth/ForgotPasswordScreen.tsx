import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { authApi } from '../../api/auth.api';
import { getApiErrorMessage } from '../../api/client';
import { colors, radius, spacing } from '../../theme';

export function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRequestCode() {
    if (!email) {
      Alert.alert('Atenção', 'Informe o e-mail da conta.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      // Recuperação SIMULADA: o backend devolve o código (em produção iria por e-mail).
      setCode(res.resetCode);
      setStep(2);
      Alert.alert('Código gerado', `Seu código de recuperação é ${res.resetCode}\n(simulado — já preenchemos para você).`);
    } catch (e) {
      Alert.alert('Erro', getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  async function handleReset() {
    if (!code || !newPassword) {
      Alert.alert('Atenção', 'Informe o código e a nova senha.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Atenção', 'A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({ email: email.trim(), code: code.trim(), newPassword });
      Alert.alert('Pronto!', 'Senha redefinida com sucesso. Faça login com a nova senha.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erro', getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Ionicons name="lock-closed" size={44} color={colors.primary} />
            <Text style={styles.title}>Recuperar senha</Text>
            <Text style={styles.subtitle}>
              {step === 1
                ? 'Informe seu e-mail para gerar um código de recuperação.'
                : 'Digite o código recebido e escolha uma nova senha.'}
            </Text>
          </View>

          {step === 1 ? (
            <>
              <Input
                label="E-mail"
                value={email}
                onChangeText={setEmail}
                placeholder="seu@email.com"
                autoCapitalize="none"
                keyboardType="email-address"
                autoCorrect={false}
              />
              <Button title="Gerar código" onPress={handleRequestCode} loading={loading} />
            </>
          ) : (
            <>
              <View style={styles.codeBox}>
                <Text style={styles.codeLabel}>Código (simulado)</Text>
                <Text style={styles.codeValue}>{code}</Text>
              </View>
              <Input label="Código de recuperação" value={code} onChangeText={setCode} keyboardType="number-pad" />
              <Input
                label="Nova senha"
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Mínimo 6 caracteres"
                secureTextEntry
              />
              <Button title="Redefinir senha" onPress={handleReset} loading={loading} />
              <Button title="Voltar" variant="ghost" onPress={() => setStep(1)} style={{ marginTop: spacing.sm }} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  header: { alignItems: 'center', marginBottom: spacing.lg },
  title: { color: colors.text, fontSize: 26, fontWeight: '800', marginTop: spacing.sm },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: spacing.sm, textAlign: 'center', paddingHorizontal: spacing.md },
  codeBox: {
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.gold,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  codeLabel: { color: colors.textMuted, fontSize: 12 },
  codeValue: { color: colors.gold, fontSize: 28, fontWeight: '800', letterSpacing: 4, marginTop: spacing.xs },
});
