import { useMemo } from 'react';
import {
  SectionList,
  Text,
  View,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemeControls } from '../../theme';
import ScreenHeader from '../../components/dashboard/ScreenHeader';
import { groupByDay } from '../../utils/dateHelpers.js';
import { NotificationItem } from '../../components/notificacao/NotificationItem.js';
import { useNotifications } from '../../context/NotificationsContext';

export function NotificationsScreen({
  navigation,
  onNavigate = (deepLink) => console.log('Abrir', deepLink),
}) {
  const tema = useTheme();
  const { modoEscuro } = useThemeControls();

  const theme = useMemo(
    () => ({
      bg: tema.fundo,
      card: tema.card,
      surface: tema.card,
      border: tema.separador,
      text: tema.texto,
      textSoft: tema.textoSecundario,
      accent: tema.icone || '#A77BFF',
      iconBg: modoEscuro ? 'rgba(167, 123, 255, 0.16)' : '#EFE6FF',
      iconFg: modoEscuro ? '#B388FF' : '#5000B7',
      successBg: modoEscuro ? 'rgba(52, 211, 153, 0.16)' : '#ECFDF5',
      successFg: modoEscuro ? '#34D399' : '#059669',
      expiredBg: modoEscuro ? 'rgba(239, 68, 68, 0.08)' : '#FEF2F2',
      expiredBorder: modoEscuro ? 'rgba(239, 68, 68, 0.28)' : '#FECACA',
      expiredIconBg: modoEscuro ? 'rgba(239, 68, 68, 0.18)' : '#FEE2E2',
      expiredFg: modoEscuro ? '#F87171' : '#DC2626',
      expiredText: modoEscuro ? '#FCA5A5' : '#991B1B',
    }),
    [tema, modoEscuro]
  );

  const { items, markRead, markAllRead } = useNotifications();

  const sections = useMemo(() => groupByDay(items), [items]);
  const unreadCount = items.filter((n) => !n.read).length;

  const open = (item) => {
    markRead(item.id);

    if (item.target) {
      navigation?.navigate('Mentores', item.target);
      return;
    }

    if (item.type === 'mentor_approved') {
      navigation?.navigate('Mentores', { section: 'MENTORES', tab: 'APROVADO' });
    } else if (item.type === 'mentor_rejected') {
      navigation?.navigate('Mentores', { section: 'MENTORES', tab: 'REPROVADO' });
    } else if (item.type === 'change_approved' || item.type === 'change_rejected') {
      navigation?.navigate('Mentores', { section: 'MENTORIAS', tab: 'TROCAS' });
    } else if (item.type === 'expired') {
      navigation?.navigate('Mentores', { section: 'MENTORIAS', tab: 'EXPIRADAS' });
    } else {
      onNavigate(item.deepLink);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader
        titulo="Notificações"
        onVoltar={() => navigation?.goBack()}
      />

      <View style={styles.subHeader}>
        <Text style={[styles.subtitle, { color: theme.textSoft }]}>
          {unreadCount === 0
            ? 'Nenhuma não lida'
            : unreadCount === 1
            ? '1 não lida'
            : `${unreadCount} não lidas`}
        </Text>

        <Pressable
          onPress={markAllRead}
          disabled={unreadCount === 0}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityState={{ disabled: unreadCount === 0 }}
        >
          <Text
            style={[
              styles.markAll,
              { color: theme.accent, opacity: unreadCount === 0 ? 0.4 : 1 },
            ]}
          >
            Marcar lidas
          </Text>
        </Pressable>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.list}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.sectionTitle, { color: theme.textSoft }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <NotificationItem
            item={item}
            theme={theme}
            onPress={open}
            onAction={open}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={36} color={theme.textSoft} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              Nenhuma notificação
            </Text>
            <Text style={[styles.message, { color: theme.textSoft, textAlign: 'center' }]}>
              Quando agendar uma mentoria ou aprovar mentores, os avisos aparecem aqui.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  subHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 8,
  },
  subtitle: { fontSize: 13 },
  markAll: { fontSize: 14, fontWeight: '600' },
  list: { paddingHorizontal: 16, paddingBottom: 32 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 4,
  },
  empty: { alignItems: 'center', gap: 8, paddingTop: 80, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  message: { fontSize: 13.5, lineHeight: 19 },
});