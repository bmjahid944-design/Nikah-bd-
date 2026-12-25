'use server';
import { randomUUID } from 'crypto';
import { redirect } from 'next/navigation';
import { supabaseServer, supabaseAdmin } from '@/lib/supabase';
import { PACKAGES } from '@/lib/config';
import { initSession } from '@/lib/sslcommerz';
import { rateLimit } from '@/lib/ratelimit';

export async function buy(form) {
  const pkg = PACKAGES[String(form.get('pkg'))]; // price comes from the server table, never the browser
  if (!pkg) redirect('/pricing');
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  if (!rateLimit(`buy:${user.id}`, 6, 10 * 60_000)) redirect('/pricing?pay=rate');

  const tranId = 'NB' + randomUUID().replaceAll('-', '');
  const { error } = await supabaseAdmin().from('payments').insert({
    tran_id: tranId, user_id: user.id, amount: pkg.price, connections: pkg.connections, premium_days: pkg.premiumDays,
  });
  if (error) redirect('/pricing?pay=error');
  const url = await initSession({ tranId, amount: pkg.price, label: pkg.label, email: user.email });
  if (!url) redirect('/pricing?pay=error');
  redirect(url);
}
