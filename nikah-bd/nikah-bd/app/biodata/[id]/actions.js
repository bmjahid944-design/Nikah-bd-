'use server';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase';
import { rateLimit } from '@/lib/ratelimit';
import { UUID_RE } from '@/lib/config';

export async function unlock(form) {
  const id = String(form.get('id') || '');
  if (!UUID_RE.test(id)) redirect('/biodata');
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  if (!rateLimit(`unlock:${user.id}`, 15, 60_000)) redirect(`/biodata/${id}?e=rate`);
  const { error } = await sb.rpc('unlock_contact', { target_biodata: id });
  if (error) {
    const code = ['no_connections', 'not_found', 'no_phone'].find((c) => error.message.includes(c)) || 'fail';
    redirect(`/biodata/${id}?e=${code}`);
  }
  redirect(`/biodata/${id}`);
}
