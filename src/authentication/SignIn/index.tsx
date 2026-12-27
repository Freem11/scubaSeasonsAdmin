import { useContext } from 'react';
import { SliderContext } from '../../shared/ui/slider/context';
import { Form } from './form';
import { sessionCheck, signInStandard } from '../../api/supabase/authenticateSupabaseCalls';
import { useSessionStore } from '../../state/useSessionStore';
import SignInPageView from './view';
import { toast } from 'react-toastify';
import screenData from '../../shared/strings.json';


export default function SignInPage() {
  const setSession = useSessionStore((s) => s.setSession);
  const { goToSlide } = useContext(SliderContext);

  const onSubmit = async (data: Form) => {
    const accessToken = await signInStandard(data);
    if (accessToken && accessToken?.data?.session !== null) {
      localStorage.setItem(
        'token',
        JSON.stringify(accessToken?.data.session.refresh_token),
      );
      setSession(accessToken.data.session);
    } else {
      toast.error(screenData.SignInPage.signInError);
      return;
    }
    await sessionCheck();
  };

  return (
    <SignInPageView
      onSubmit={onSubmit}
      goToSlide={goToSlide}
    />
  );
}
