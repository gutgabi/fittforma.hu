import { redirect } from 'next/navigation';

// A Rendezvények oldal beolvadt a Csoportos edzések oldalba (rendezvénynaptár).
export default function EventsRedirect() {
  redirect('/csoportos-edzesek#rendezvenynaptar');
}
