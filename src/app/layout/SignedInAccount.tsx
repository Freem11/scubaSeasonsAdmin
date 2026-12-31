import { useSessionStore } from '../../state/useSessionStore';
import screenData from '../../shared/strings.json';

// Shows which account is signed in: the e-mail address of the session, above the "Sign out" button.
// The text stays on one line. An address that is too long gets an ellipsis, and the `title` attribute holds the full address.
// The classes are the text utilities of spectre.css. This component reads the address only: it does not write it anywhere.
export default function SignedInAccount() {
  const email = useSessionStore((s) => s.session?.user?.email)?.trim();

  // A session with no address: no label shows.
  if (!email) {
    return null;
  }

  return (
    <div className="text-ellipsis text-tiny text-muted" title={email}>
      {screenData.AdminLayout.signedInAs} {email}
    </div>
  );
}
