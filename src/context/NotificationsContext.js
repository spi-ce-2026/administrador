import { createContext, useContext, useState } from 'react';
import { MOCK_NOTIFICATIONS } from '../mocks/notificationsData';

const NotificationsContext = createContext();

export function NotificationsProvider({ children }) {
  const [items, setItems] = useState(MOCK_NOTIFICATIONS);

  const addNotification = ({
    type = 'mentor_approved',
    title,
    message,
    deepLink = '/mentores',
    target = null,
  }) => {
    const nova = {
      id: Date.now().toString(),
      type,
      title,
      message,
      createdAt: new Date().toISOString(),
      read: false,
      deepLink,
      target,
    };
    setItems((prev) => [nova, ...prev]);
  };

  const markRead = (id) =>
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const markAllRead = () =>
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));

  return (
    <NotificationsContext.Provider value={{ items, addNotification, markRead, markAllRead }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationsContext);
}