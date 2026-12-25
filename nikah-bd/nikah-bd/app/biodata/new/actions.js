'use server';
import { redirect } from 'next/navigation';
import { supabaseServer, supabaseAdmin } from '@/lib/supabase';
import { validateBiodata } from '@/lib/validate';
import { rateLimit } from '@/lib/ratelimit';

export async function saveBiodata(_prev, form) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  if (!rateLimit(`bio:${user.id}`, 10, 10 * 60_000)) return { error: 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।' };

  const { data, phone, error } = validateBiodata(form);
  if (error) return { error };

  const { data: existing } = await sb.from('biodatas').select('id').eq('user_id', user.id).maybeSingle();
  if (!existing) {
    if (!phone) return { error: 'অভিভাবকের মোবাইল নম্বর দিন।' };
    const { data: row, error: e } = await sb.from('biodatas').insert({ ...data, user_id: user.id }).select('id').single();
    if (e) return { error: 'বায়োডাটা সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।' };
    const { error: pe } = await sb.from('guardian_contacts').insert({ biodata_id: row.id, phone }); // RLS: owner insert only
    if (pe) return { error: 'ফোন নম্বর সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।' };
  } else {
    const { error: e } = await sb.from('biodatas').update({ ...data, approved: false }).eq('id', existing.id);
    if (e) return { error: 'বায়োডাটা হালনাগাদ করা যায়নি।' };
    // ownership was proven above through RLS; phone can't be updated by the browser, so the server does it
    if (phone) await supabaseAdmin().from('guardian_contacts').upsert({ biodata_id: existing.id, phone });
  }
  redirect('/dashboard?saved=1');
}
