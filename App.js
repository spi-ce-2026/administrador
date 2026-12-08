import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@mentorias/auth';
import AppTabs from './src/navigation/AppTabs';
import { ThemeProvider, useTheme } from './src/theme';
import { NotificationsProvider } from './src/context/NotificationsContext';

function Navegacao() {
  const tema = useTheme();
  const base = tema.modoEscuro ? DarkTheme : DefaultTheme;
  const temaNavegacao = {
    ...base,
    colors: {
      ...base.colors,
      background: tema.fundo,
      card: tema.tabBar,
      primary: tema.tabAtivo,
    },
  };

  return (
    <NavigationContainer theme={temaNavegacao}>
      <AppTabs />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <NotificationsProvider>
            <Navegacao />
          </NotificationsProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}