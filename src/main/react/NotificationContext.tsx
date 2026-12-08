import React, { createContext, useContext, useState } from 'react';

export interface AppNotification {
  id: number;
  text: string;
}

interface NotificationContextType {
  notifications: AppNotification[];
  addNotification: (text: string) => void;
}

const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  addNotification: () => {},
});

export const useNotifications = () => useContext(NotificationContext);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  let idCounter = 0;

  const addNotification = (text: string) => {
    const id = Date.now() + idCounter++;
    setNotifications(prev => [...prev, { id, text }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000); // Исчезает через 5 сек
  };

  return (
    <NotificationContext.Provider value={{ notifications, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
}