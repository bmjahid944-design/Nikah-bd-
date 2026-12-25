'use server';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase';
import { rateLimit, clientIp } from '@/lib/ratelimit';

const ERR = {
  'Invalid login credentials': 'ইমেইল বা পাসওয়ার্ড ভুল।',
  'User already registered': 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে।',
  'Email not confirmed': 'প্রথমে ইমেইলে পাঠানো লিঙ্কে অ্যাকাউন্ট নিশ্চিত করুন।',
};

export async function authenticate(_prev, form) {
  const mode = form.get('mode') === 'signup' ? 'signup' : 'login';
  const email = String(form.get('email') || '').trim().toLowerCase();
  const password = String(form.get('password') || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return { error: 'সঠিক ইমেইল দিন।' };
  if (password.length < 8 || password.length > 72) return { error: 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।' };

  const ip = await clientIp();
  if (!rateLimit(`auth-ip:${ip}`, 15, 10 * 60_000) || !rateLimit(`auth-em:${email}`, 8, 10 * 60_000))
    return { error: 'অনেকবার চেষ্টা করা হয়েছে। ১০ মিনিট পর আবার চেষ্টা করুন।' };

  const sb = await supabaseServer();
  if (mode === 'login') {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return { error: ERR[error.message] || 'লগইন করা যায়নি। আবার চেষ্টা করুন।' };
    redirect('/dashboard');
  }
  const { data, error } = await sb.auth.signUp({
    email, password, options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard` },
  });
  if (error) return { error: ERR[error.message] || 'সাইন আপ করা যায়নি। আবার চেষ্টা করুন।' };
  if (data.session) redirect('/dashboard');
  return { ok: 'সাইন আপ সফল! আপনার ইমেইলে পাঠানো লিঙ্কে ক্লিক করে অ্যাকাউন্ট নিশ্চিত করুন।' };
}

export async function logout() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect('/');
}
