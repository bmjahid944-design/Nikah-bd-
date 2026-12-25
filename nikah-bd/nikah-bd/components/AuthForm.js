'use client';
import { useActionState } from 'react';
import { authenticate } from '@/app/login/actions';

export default function AuthForm({ mode }) {
  const [state, action, pending] = useActionState(authenticate, null);
  const signup = mode === 'signup';
  return (
    <form action={action} className="narrow">
      <input type="hidden" name="mode" value={mode} />
      <label htmlFor="email">ইমেইল</label>
      <input id="email" name="email" type="email" required autoComplete="email" />
      <label htmlFor="password">পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</label>
      <input id="password" name="password" type="password" required minLength={8} maxLength={72}
        autoComplete={signup ? 'new-password' : 'current-password'} />
      {state?.error && <div className="msg err">{state.error}</div>}
      {state?.ok && <div className="msg ok">{state.ok}</div>}
      <p><button className="btn" disabled={pending}>{pending ? 'অপেক্ষা করুন…' : signup ? 'সাইন আপ করুন' : 'লগইন করুন'}</button></p>
    </form>
  );
}
