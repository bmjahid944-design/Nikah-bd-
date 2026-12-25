'use server';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase';
import { UUID_RE } from '@/lib/config';

async function guard(form) {
  const id = String(form.get('id') || '');
  const sb = await supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok || !UUID_RE.test(id)) throw new Error('forbidden');
  return { sb, id };
}
export async function approve(form) {
  const { sb, id } = await guard(form);
  await sb.from('biodatas').update({ approved: true }).eq('id', id); // RLS: admin policy
  revalidatePath('/admin');
}
export async function reject(form) { // rejecting removes the submission; the owner can submit a corrected one
  const { sb, id } = await guard(form);
  await sb.from('biodatas').delete().eq('id', id);
  revalidatePath('/admin');
}
