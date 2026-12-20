import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { io } from 'socket.io-client';
import { API_ORIGIN } from '../utils/constants';

interface Notice {
  title: string;
  message: string;
}

interface NotificationContextValue {
  notify: (notice: Notice) => void;
}

const NotificationContext = createContext<NotificationContextValue>({ notify: () => undefined });

export const useNotify = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }: { children: React.ReactNode }) => {
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return undefined;
    const socket = io(API_ORIGIN, { transports: ['websocket', 'polling'] });
    socket.on('notification', (payload: Notice) => {
      if (payload?.message) setNotice(payload);
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  const value = useMemo(() => ({ notify: (next: Notice) => setNotice(next) }), []);

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <Snackbar open={Boolean(notice)} autoHideDuration={4000} onClose={() => setNotice(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity="info" onClose={() => setNotice(null)} sx={{ width: '100%' }}>
          <strong>{notice?.title}</strong>
          <div>{notice?.message}</div>
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
};
