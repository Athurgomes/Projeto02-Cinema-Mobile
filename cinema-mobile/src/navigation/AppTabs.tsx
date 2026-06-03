import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { FilmesScreen } from '../screens/FilmesScreen';
import { SessoesScreen } from '../screens/SessoesScreen';
import { MeusIngressosScreen } from '../screens/MeusIngressosScreen';
import { PerfilScreen } from '../screens/PerfilScreen';
import { TabParamList } from './types';
import { colors } from '../theme';

const Tab = createBottomTabNavigator<TabParamList>();

const icons: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
  Filmes: 'film',
  Sessoes: 'calendar',
  MeusIngressos: 'ticket',
  Perfil: 'person',
};

export function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 60, paddingBottom: 8, paddingTop: 6 },
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Filmes" component={FilmesScreen} options={{ title: 'Filmes' }} />
      <Tab.Screen name="Sessoes" component={SessoesScreen} options={{ title: 'Sessões' }} />
      <Tab.Screen name="MeusIngressos" component={MeusIngressosScreen} options={{ title: 'Ingressos' }} />
      <Tab.Screen name="Perfil" component={PerfilScreen} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
}
