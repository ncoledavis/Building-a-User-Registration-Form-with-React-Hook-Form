import type { View } from './store';

interface Props {
  onNavigate: (view: View) => void;
}

export function TermsPage({ onNavigate }: Props) {
  return (
    <main className="terms-page">
      <div className="terms-card">
        <h1 className="terms-title">Terms &amp; Conditions</h1>
        <p className="terms-rule">Don't be an asshole.</p>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => onNavigate('register')}
        >
          Got it, take me back
        </button>
      </div>
    </main>
  );
}
