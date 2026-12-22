import { AppContextProvider } from './AppContext';
import { AuthProvider } from './AuthContext';
import { ToastProvider } from './ToastContext';

export const AppProviders = ({ children }) => (
  <ToastProvider>
    <AuthProvider>
      <AppContextProvider>{children}</AppContextProvider>
    </AuthProvider>
  </ToastProvider>
);
