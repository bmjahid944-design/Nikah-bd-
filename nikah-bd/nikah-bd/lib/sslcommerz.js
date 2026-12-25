import { supabaseAdmin } from './supabase';
const E = process.env;

export async function initSession({ tranId, amount, label, email }) {
  const site = E.NEXT_PUBLIC_SITE_URL;
  const body = new URLSearchParams({
    store_id: E.SSLCOMMERZ_STORE_ID, store_passwd: E.SSLCOMMERZ_STORE_PASSWORD,
    total_amount: String(amount), currency: 'BDT', tran_id: tranId,
    success_url: `${site}/api/pay/success`, fail_url: `${site}/api/pay/fail`,
    cancel_url: `${site}/api/pay/cancel`, ipn_url: `${site}/api/pay/ipn`,
    product_name: label, product_category: 'service', product_profile: 'non-physical-goods',
    shipping_method: 'NO', num_of_item: '1',
    cus_name: email.split('@')[0], cus_email: email, cus_add1: 'Dhaka', cus_city: 'Dhaka',
    cus_country: 'Bangladesh', cus_phone: '01700000000',
  });
  const r = await fetch(E.SSLCOMMERZ_INIT_URL, { method: 'POST', body, cache: 'no-store' });
  const j = await r.json().catch(() => ({}));
  return j.status === 'SUCCESS' ? j.GatewayPageURL : null;
}

// Used by both the success redirect and the IPN. Safe to call many times.
export async function processPayment(form) {
  const valId = form.get('val_id'), tranId = form.get('tran_id');
  if (!valId || !tranId) return false;
  const db = supabaseAdmin();
  const { data: p } = await db.from('payments').select('*').eq('tran_id', String(tranId)).maybeSingle();
  if (!p) return false;
  if (p.status === 'paid') return true;

  const url = `${E.SSLCOMMERZ_VALIDATE_URL}?val_id=${encodeURIComponent(String(valId))}` +
    `&store_id=${encodeURIComponent(E.SSLCOMMERZ_STORE_ID)}&store_passwd=${encodeURIComponent(E.SSLCOMMERZ_STORE_PASSWORD)}&format=json`;
  const v = await fetch(url, { cache: 'no-store' }).then((r) => r.json()).catch(() => null);
  const ok = v && ['VALID', 'VALIDATED'].includes(v.status) && v.tran_id === p.tran_id &&
    v.currency_type === 'BDT' && Number(v.amount) === Number(p.amount);
  if (!ok) return false;
  await db.rpc('fulfill_payment', { p_tran: p.tran_id, p_amount: p.amount }); // idempotent
  return true;
}
