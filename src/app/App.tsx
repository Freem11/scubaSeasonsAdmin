import { useEffect, useLayoutEffect, useState } from 'react';
import { useSessionStore } from '../state/useSessionStore';
import './App.css'
import { supabase } from '../api/supabase/supabase';
import { sessionCheck, sessionRefresh } from '../api/supabase/authenticateSupabaseCalls';
import LoadingScreen from './LoadingScreen';
import AuthenticationPage from '../authentication';
import LayoutMainView from './layout';
import { MapContextProvider } from '../shared/ui/googleMap/mapContextProvider';
import { ToastContainer } from 'react-toastify';

function App() {
  const [appIsReady, setAppIsReady] = useState(false);
  const session = useSessionStore((s) => s.session);
  
  
  useEffect(() => {
    async function getUserData() {
      await supabase.auth.getSession().then((value) => {
        localStorage.setItem('tokenAdmin', JSON.stringify(value.data.session));
        useSessionStore.getState().setSession(value.data.session);
      });
    }
    getUserData();
  }, []);
  
  const handleStartup = async () => {
    try {
      const valuless = localStorage.getItem('tokenAdmin');
      if (valuless) {
        const value = JSON.parse(valuless);
        if (value && value.session) {
          if (value.session.refresh_token) {
            const newSession = await sessionRefresh(
              value.session.refresh_token,
            );
            if(newSession){
              useSessionStore.getState().setSession(newSession.session);
            }

          }
        }
      }
      await sessionCheck();
      localStorage.removeItem('tokenAdmin');
    } catch (error) {
      console.log('no dice:', error);
    }

      setAppIsReady(true);
  };
  
  useLayoutEffect(() => {
    handleStartup();
  }, []);

  if (!appIsReady) {
    return <LoadingScreen />;
  }
  
  return (
                    <MapContextProvider>
                     {/* { !activeSession ? <AuthenticationPage /> : <AdminPage />} */}
                     { !session ? <AuthenticationPage /> : <LayoutMainView />}
                     <ToastContainer />
                   </MapContextProvider>
  )
}

export default App
