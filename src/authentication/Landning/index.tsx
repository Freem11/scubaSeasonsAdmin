import { useContext } from 'react';
import { Provider } from '@supabase/supabase-js';
import { useSessionStore } from '../../state/useSessionStore';
import LandingPageView from './view';
import { SliderContext } from '../../shared/ui/slider/context';
import { socialSignIn } from '../../api/supabase/authenticateSupabaseCalls';
import { createProfile, grabProfileById } from '../../api/supabase/accountSupabaseCalls';
import { ActiveSession } from '../../shared/entities/session';

/**
 * The shape handleSupabaseSetup reads: a session, or a session that carries a nested `session`.
 * The caller passes the pending promise of socialSignIn, not awaited; the cast keeps that behaviour.
 * See DevDocs/admin/P4_REPORT_2026-10-13.md, the items for Matt.
 */
type SessionPayload = ActiveSession & { session?: ActiveSession };

export default function LandingPage() {
  const { goToSlide } = useContext(SliderContext);
  const setSession = useSessionStore((s) => s.setSession);

  async function getSocialSignIn(provider: Provider) {
    const signInData = socialSignIn(provider);
    if (signInData) handleSupabaseSetup(signInData as unknown as SessionPayload, setSession);
  }

  async function handleSupabaseSetup(sessionToken: SessionPayload, setSession: (session: ActiveSession | null) => void) {
    if (sessionToken) {
      await localStorage.setItem('token', JSON.stringify(sessionToken));
      if (sessionToken.session) {
        setSession(sessionToken.session);
      } else {
        setSession(sessionToken);
      }
      let sanitizeData;
      if (sessionToken.session) {
        sanitizeData = sessionToken.session;
      } else {
        sanitizeData = sessionToken;
      }

      const profileCheck = await grabProfileById(sanitizeData.user.id);

      if (profileCheck && profileCheck.length === 0) {
        await createProfile({
          id:    sanitizeData.user.id,
          email: sanitizeData.user.email,
        });
      }
    }
  }

  return (
    <LandingPageView
      goToSlide={goToSlide}
      socialSignIn={getSocialSignIn}
    />
  );
}
