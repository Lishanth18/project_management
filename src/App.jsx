import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@contexts/AuthContext';
import { ThemeProvider } from '@contexts/ThemeContext';
import { AppProvider } from '@contexts/AppContext';
import AppRoutes from "@routes/AppRoutes.jsx";
import { initDB, migrateFromLocalStorage } from '@services/indexedDB.service';

function App() {
  useEffect(() => {
    // Initialize IndexedDB when app starts
    const initializeDatabase = async () => {
      try {
        await initDB();
        console.log('✅ IndexedDB initialized');
        
        // Check if we need to migrate from localStorage
        const migrated = localStorage.getItem('indexeddb_migrated');
        if (!migrated) {
          await migrateFromLocalStorage();
          localStorage.setItem('indexeddb_migrated', 'true');
          console.log('✅ Data migrated from localStorage to IndexedDB');
        }
      } catch (error) {
        console.error('❌ Failed to initialize IndexedDB:', error);
      }
    };

    initializeDatabase();
  }, []);

  return (
    <>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <AppProvider>
              <AppRoutes />
              
              {/* Toast Notifications */}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: 'var(--toast-bg)',
                    color: 'var(--toast-color)',
                  },
                  success: {
                    iconTheme: {
                      primary: '#10b981',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: '#ef4444',
                      secondary: '#fff',
                    },
                  },
                }}
              />
            </AppProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </>
    
  );
}

export default App;