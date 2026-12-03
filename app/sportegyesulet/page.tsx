import { redirect } from 'next/navigation';

// A Sportegyesület oldal beolvadt a Csoportos edzések oldalba (az oldal utolsó harmada).
export default function ClubRedirect() {
  redirect('/csoportos-edzesek#sportegyesulet');
}
