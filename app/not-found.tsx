import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="page-plain">
      <div className="ff-container" style={{ textAlign: 'center' }}>
        <h1 className="ff-section-title">Ez az oldal nem található</h1>
        <p style={{ marginBottom: 20 }}>Lehet, hogy a program már lezárult, vagy elírás van a címben.</p>
        <Link href="/" className="ff-btn ff-btn--lime">Vissza a főoldalra</Link>
      </div>
    </div>
  );
}
