import { hoursAgo } from '../utils/dateHelpers';

export const MOCK_NOTIFICATIONS = [

  {
    id: '3',
    type: 'reminder_24h',
    title: 'Sua mentoria é amanhã',
    message: 'Qui, 14/11 às 19h',
    createdAt: hoursAgo(26),
    read: true,
    deepLink: '/mentorias/42',
  },
  {
    id: '4',
    type: 'expired',
    title: 'Mentoria expirada',
    message: 'Pedido com Lucas não foi confirmado',
    createdAt: hoursAgo(30),
    read: true,
    deepLink: '/mentores',
  },
];