import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "@mentorias/auth"; // <-- Importe o hook de auth

import TabBar from "../components/dashboard/TabBar";
import DashboardScreen from "../screens/dashboard/DashboardScreen";
import MoreScreen from "../screens/dashboard/MoreScreen";
import PlaceholderScreen from "../screens/dashboard/PlaceholderScreen";
import { dashboardMock } from "../mocks/dashboard/dashboard";
import MentorsScreen from "../screens/mentor/MentorsScreen";
import VouchersScreen from "../screens/voucher/VouchersScreen";
import TagsScreen from "../screens/tags/TagsScreen";
import UsersScreen from "../screens/UsersScreen";
import UserDetailScreen from "../screens/users/UserDetailScreen";
import AnalyticsScreen from "../screens/analytics/AnalyticsScreen";
import { NotificationsScreen } from "../screens/notificacao/NotificationsScreen";

// Importe as 3 telas que você mandou no início (ajuste os caminhos se necessário)
import LoginScreen from "../screens/LoginScreen";
import RestrictedScreen from "../screens/RestrictedScreen";
import AccountScreen from "../screens/AccountScreen";

const Tab = createBottomTabNavigator();
const RootStack = createNativeStackNavigator(); // <-- Stack principal para controlar o Login
const MaisStack = createNativeStackNavigator();
const UsuariosStack = createNativeStackNavigator();
const InicioStack = createNativeStackNavigator();

function InicioNavigator() {
  return (
    <InicioStack.Navigator screenOptions={{ headerShown: false }}>
      <InicioStack.Screen name="Dashboard" component={DashboardScreen} />
      <InicioStack.Screen name="Analytics" component={AnalyticsScreen} />
    </InicioStack.Navigator>
  );
}

function UsuariosNavigator() {
  return (
    <UsuariosStack.Navigator screenOptions={{ headerShown: false }}>
      <UsuariosStack.Screen name="UsersList" component={UsersScreen} />
      <UsuariosStack.Screen name="UserDetail" component={UserDetailScreen} />
    </UsuariosStack.Navigator>
  );
}

function MaisNavigator() {
  return (
    <MaisStack.Navigator screenOptions={{ headerShown: false }}>
      <MaisStack.Screen name="MaisMenu" component={MoreScreen} />
      <MaisStack.Screen name="Account" component={AccountScreen} />
      <MaisStack.Screen name="Analytics" component={AnalyticsScreen} />
      <MaisStack.Screen name="Vouchers" component={VouchersScreen} />
      <MaisStack.Screen name="Tags" component={TagsScreen} />
      <MaisStack.Screen name="Notificacoes" component={NotificationsScreen} />
      <MaisStack.Screen
        name="Configuracoes"
        component={PlaceholderScreen}
        initialParams={{ titulo: "Configurações", voltar: true }}
      />
    </MaisStack.Navigator>
  );
}

// Suas abas viram um componente interno
function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name="Inicio"
        component={InicioNavigator}
        options={{ title: "Início" }}
      />
      <Tab.Screen
        name="Mentores"
        component={MentorsScreen}
        options={{ tabBarBadge: dashboardMock.mentoresPendentes }}
      />
      <Tab.Screen
        name="Usuarios"
        component={UsuariosNavigator}
        options={{ title: "Usuários" }}
      />
      <Tab.Screen name="Mais" component={MaisNavigator} />
    </Tab.Navigator>
  );
}

// O export default agora decide entre Login, Restrito ou as Abas
export default function AppTabs() {
  const { user, loading } = useAuth();

  if (loading) return null; // Ou seu componente de splash/loading

  // Ajuste a condição de role conforme o que sua API retorna (ex: "admin", "ADMIN")
  const isAdmin = user?.role?.toLowerCase().includes("admin");

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <RootStack.Screen name="Login" component={LoginScreen} />
      ) : !isAdmin ? (
        <RootStack.Screen name="Restricted" component={RestrictedScreen} />
      ) : (
        <RootStack.Screen name="MainTabs" component={MainTabs} />
      )}
    </RootStack.Navigator>
  );
}