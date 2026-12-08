import React, { createContext, useCallback, useContext, useRef, useState } from 'react';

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
  
  // ⚡ useRef сохраняет значение между рендерами, счетчик не будет сбрасываться
  const idCounter = useRef(0);

  // ⚡ useCallback гарантирует, что функция не пересоздается при каждом рендере
  const addNotification = useCallback((text: string) => {
    const id = ++idCounter.current; // Инкрементируем ref
    setNotifications(prev => [...prev, { id, text }]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
}