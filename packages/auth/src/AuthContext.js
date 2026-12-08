import { createContext, useState, useContext, useMemo, useEffect, useRef } from "react";
import { signInWithCredential, GoogleAuthProvider, onIdTokenChanged } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DeviceEventEmitter, Platform, View } from "react-native";
import { ActivityIndicator, useTheme } from "react-native-paper";

import { auth, signOutFirebaseAndGoogle, GoogleSignin, isExpoGo } from "./firebase";
import { authService } from "./api";
import { log } from "./logger";
import { showErrorAlert } from "./errorHandler";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const theme = useTheme();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(true);
  const loginInProgress = useRef(false);

  const isDevEnvironment = Platform.OS === "web" || isExpoGo || !GoogleSignin;

  // Restaurar sessão ao iniciar o app
  useEffect(() => {
    log("AuthContext -> Restaurando sessão ao iniciar o app");
    const restoreSession = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        const savedUser = await AsyncStorage.getItem("user");
        log("AuthContext -> restoreSession -> token:", token);

        // Restaura sessão de desenvolvimento no Expo Go / Web se não houver token real
        if (isDevEnvironment && savedUser && !token) {
          setUser(JSON.parse(savedUser));
          return;
        }

        if (token && savedUser) {
          try {
            log("AuthContext -> restoreSession -> fazendo requisição ao backend getMe");
            const { data: backendUser } = await authService.getMe();
            log("AuthContext -> restoreSession -> backendUser:", backendUser);
            setUser({
              ...JSON.parse(savedUser),
              ...backendUser,
            });
          } catch (error) {
            log("AuthContext -> Token expirado, limpando sessão", error);
            await authService.logout();
            await AsyncStorage.removeItem("user");
            setUser(null);
          }
        }
      } catch (error) {
        log("Erro ao restaurar sessão:", error);
      } finally {
        setInitializing(false);
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Escuta evento quando o refresh falha e apaga tokens
  useEffect(() => {
    log("AuthContext -> Adicionando listener para 'auth:changed'");
    const subscription = DeviceEventEmitter.addListener("auth:changed", async () => {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        await AsyncStorage.removeItem("user");
        setUser(null);
      }
    });
    return () => subscription.remove();
  }, []);

  // Listener do Firebase para renovação automática
  useEffect(() => {
    log("AuthContext -> Adicionando listener onIdTokenChanged do Firebase");
    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      if (initializing || isDevEnvironment) return;
      if (loginInProgress.current) return;

      log(
        "AuthContext -> onIdTokenChanged -> firebaseUser:",
        firebaseUser ? firebaseUser.email : "usuario não autenticado"
      );

      if (firebaseUser) {
        try {
          const firebaseIdToken = await firebaseUser.getIdToken();
          await authService.login({ idToken: firebaseIdToken });
          const { data: backendUser } = await authService.getMe();

          if (user?.id !== backendUser?.id) {
            await AsyncStorage.setItem("user", JSON.stringify(backendUser));
            setUser(backendUser);
          }

          log("AuthContext -> Token renovado automaticamente");
        } catch (error) {
          log("Erro ao renovar token:", error);

          if (error.response?.status === 401 || error.response?.status === 403) {
            await authService.logout();
            await AsyncStorage.removeItem("user");
            setUser(null);
          }
        }
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, [initializing]);

  const login = async () => {
    log("AuthContext.js -> login");
    loginInProgress.current = true;
    setLoading(true);
    try {
      // Modo Desenvolvedor no Expo Go e na Web (evita erro de módulo nativo ausente)
      if (isDevEnvironment) {
        const devUser = {
          id: "dev-admin",
          name: "Admin Dev",
          email: "admin@uberhub.com",
          role: "admin",
        };
        await AsyncStorage.setItem("user", JSON.stringify(devUser));
        setUser(devUser);
        return;
      }

      // 1. Login nativo com Google no Android/iOS (Development Build / APK)
      const { type, data } = await GoogleSignin.signIn();
      if (type === "cancelled") return;

      // 2. Autenticar no Firebase
      const credential = GoogleAuthProvider.credential(data.idToken);
      const { user: firebaseUser } = await signInWithCredential(auth, credential);

      // 3. Obter Firebase idToken
      const firebaseIdToken = await firebaseUser.getIdToken();

      // 4. Login no backend
      await authService.login({ idToken: firebaseIdToken });

      // 5. Buscar dados completos do usuário
      const { data: backendUser } = await authService.getMe();

      // 6. Salvar dados do backend
      await AsyncStorage.setItem("user", JSON.stringify(backendUser));

      // 7. Atualizar estado com dados do backend
      setUser(backendUser);
    } catch (error) {
      log("Erro ao fazer login:", error);
      setUser(null);
      showErrorAlert(error, "Não foi possível entrar");
    } finally {
      loginInProgress.current = false;
      setLoading(false);
    }
  };

  const logout = async () => {
    log("AuthContext.js -> logout");
    try {
      await signOutFirebaseAndGoogle();
      await authService.logout();
      await AsyncStorage.removeItem("user");
      setUser(null);
    } catch (error) {
      log("Erro ao fazer logout:", error);
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      initializing,
      login,
      logout,
      isAuthenticated: !!user,
    }),
    [user, loading, initializing]
  );

  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: theme.colors.surface,
        }}
      >
        <ActivityIndicator size={100} animating={true} color={theme.colors.primary} />
      </View>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};