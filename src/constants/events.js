export const EVENT_TYPES = {
  reminder_24h: { icon: 'calendar-outline', tone: 'default', action: 'Ver detalhes' },
  reminder_1h: { icon: 'videocam-outline', tone: 'default', action: 'Entrar na sala' },
  expired: { icon: 'time-outline', tone: 'expired', action: 'Ver mentorias' },
  feedback: { icon: 'chatbubble-ellipses-outline', tone: 'success', action: 'Ler feedback' },
  mentor_approved: { icon: 'checkmark-circle-outline', tone: 'success', action: 'Ver mentores' },
  mentor_rejected: { icon: 'close-circle-outline', tone: 'expired', action: 'Ver mentores' },
  change_approved: { icon: 'swap-horizontal-outline', tone: 'success', action: 'Ver trocas' },
  change_rejected: { icon: 'swap-horizontal-outline', tone: 'expired', action: 'Ver trocas' },
};