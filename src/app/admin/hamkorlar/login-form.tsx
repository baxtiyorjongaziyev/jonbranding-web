'use client';
import { FC, useState } from 'react';

type Props = {
  title?: string;
  /** `team` — sotuv jamoasi paroli ham qabul qilinadi (SALES_TEAM_SECRET). */
  scope?: 'admin' | 'team';
  labels?: { password: string; submit: string; error: string };
};

const LoginForm: FC<Props> = ({ title = 'Admin — Hamkorlar', scope = 'admin', labels = { password: 'Parol', submit: 'Kirish', error: "Parol noto'g'ri yoki ulanishda xato. Qayta urinib ko‘ring." } }) => {
  const [secret, setSecret] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(false);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret, scope }),
      });
      if (res.ok) {
        window.location.reload();
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-sm px-5 py-24">
      <h1 className="text-xl font-black">{title}</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input
          type="password"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder={labels.password}
          aria-label={labels.password}
          className="w-full rounded-xl border px-4 py-3"
          autoFocus
        />
        {error && <p role="alert" className="text-sm font-bold text-red-600">{labels.error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-primary py-3 font-black text-white disabled:opacity-60"
        >
          {labels.submit}
        </button>
      </form>
    </main>
  );
};

export default LoginForm;
