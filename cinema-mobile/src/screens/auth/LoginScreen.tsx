import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/Screen';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../api/client';
import { AuthStackParamList } from '../../navigation/types';
import { colors, spacing } from '../../theme';

export function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('demo@cinema.com');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert('Atenção', 'Preencha e-mail e senha.');
      return;
    }
    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (e) {
      Alert.alert('Não foi possível entrar', getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.logoBox}>
            <Ionicons name="film" size={56} color={colors.primary} />
            <Text style={styles.logo}>CinePUC</Text>
            <Text style={styles.subtitle}>Seu cinema no bolso</Text>
          </View>

          <Input
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="seu@email.com"
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
          />
          <Input
            label="Senha"
            value={password}
            onChangeText={setPassword}
            placeholder="Sua senha"
            secureTextEntry
          />

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={styles.forgot}>
            <Text style={styles.link}>Esqueci minha senha</Text>
          </TouchableOpacity>

          <Button title="Entrar" onPress={handleLogin} loading={loading} />

          <View style={styles.footer}>
            <Text style={styles.muted}>Não tem conta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.link}>Criar conta</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.demo}>Conta demo: demo@cinema.com / 123456</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  logoBox: { alignItems: 'center', marginBottom: spacing.xl },
  logo: { color: colors.text, fontSize: 32, fontWeight: '800', marginTop: spacing.sm, letterSpacing: 0.5 },
  subtitle: { color: colors.textMuted, fontSize: 14, marginTop: spacing.xs },
  forgot: { alignSelf: 'flex-end', marginBottom: spacing.md },
  link: { color: colors.primary, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  muted: { color: colors.textMuted },
  demo: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl, fontSize: 12 },
});
