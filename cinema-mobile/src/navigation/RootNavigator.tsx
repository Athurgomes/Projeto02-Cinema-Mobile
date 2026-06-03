import React from 'react';
import { View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { Loading } from '../components/Loading';
import { colors } from '../theme';
import { AuthStack } from './AuthStack';
import { AppTabs } from './AppTabs';
import { RootStackParamList } from './types';
import { SessoesScreen } from '../screens/SessoesScreen';
import { AssentosScreen } from '../screens/booking/AssentosScreen';
import { LanchesScreen } from '../screens/booking/LanchesScreen';
import { PagamentoScreen } from '../screens/booking/PagamentoScreen';
import { ComprovanteScreen } from '../screens/booking/ComprovanteScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    primary: colors.primary,
    border: colors.border,
    notification: colors.primary,
  },
};

export function RootNavigator() {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <Loading message="Carregando..." />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {!token ? (
        <AuthStack />
      ) : (
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
          <Stack.Screen name="SessoesFilme" component={SessoesScreen} options={{ title: 'Sessões' }} />
          <Stack.Screen name="Assentos" component={AssentosScreen} options={{ title: 'Escolha os assentos' }} />
          <Stack.Screen name="Lanches" component={LanchesScreen} options={{ title: 'Lanches & Combos' }} />
          <Stack.Screen name="Pagamento" component={PagamentoScreen} options={{ title: 'Pagamento' }} />
          <Stack.Screen
            name="Comprovante"
            component={ComprovanteScreen}
            options={{ title: 'Comprovante', headerBackVisible: false, gestureEnabled: false }}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
