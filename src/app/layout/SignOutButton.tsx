import { useEffect, useState } from 'react';
import Button from '../../shared/ui/button';
import { signOut } from '../../api/supabase/authenticateSupabaseCalls';
import { useSessionStore } from '../../state/useSessionStore';
import screenData from '../../shared/strings.json';

// The Supabase library keeps the session in localStorage under the key sb-<project ref>-auth-token.
const isLibrarySessionKey = (key: string) => key.startsWith('sb-') && key.endsWith('-auth-token');

// The keys that this tool writes at sign-in and at startup.
const APP_SESSION_KEYS = ['tokenAdmin', 'token'];

function removeStoredSession() {
  Object.keys(localStorage)
    .filter((key) => APP_SESSION_KEYS.includes(key) || isLibrarySessionKey(key))
    .forEach((key) => localStorage.removeItem(key));
}

export default function SignOutButton() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  // A sign-out in a different tab removes the session of the library. This tab then reloads and shows the sign-in page.
  // The browser sends a `storage` event only to the other tabs, so the tab that signs out does not reload two times.
  // `tokenAdmin` is not examined here: App.tsx removes that key at each page start, and two tabs would reload each other.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) {
        return;
      }
      const storageCleared = event.key === null;
      const sessionRemoved = event.key !== null && isLibrarySessionKey(event.key) && event.newValue === null;
      if (storageCleared || sessionRemoved) {
        window.location.reload();
      }
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleSignOut = async () => {
    if (!window.confirm(screenData.AdminLayout.signOutConfirm)) {
      return;
    }

    setIsSigningOut(true);

    try {
      // `signOut` logs the error of a failed request. The steps below run in each case.
      await signOut();
    } catch (error) {
      console.log('couldn\'t logout,', error);
    }

    // The library keeps its key when the request fails, so remove each key here.
    removeStoredSession();
    useSessionStore.getState().setSession(null);
    // The reload clears the state that App.tsx and the map provider keep.
    window.location.reload();
  };

  return (
    <Button className="btn-md" type="button" onClick={handleSignOut} disabled={isSigningOut}>
      {screenData.AdminLayout.signOut}
    </Button>
  );
}
