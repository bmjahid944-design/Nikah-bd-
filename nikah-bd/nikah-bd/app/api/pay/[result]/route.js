import { NextResponse } from 'next/server';
import { processPayment } from '@/lib/sslcommerz';

const site = () => process.env.NEXT_PUBLIC_SITE_URL;

export async function POST(req, { params }) {
  const { result } = await params;
  const form = await req.formData();
  if (result === 'ipn') { await processPayment(form); return new Response('OK'); }
  if (result === 'success') {
    const ok = await processPayment(form); // validates with SSLCommerz before adding anything
    return NextResponse.redirect(`${site()}/dashboard?pay=${ok ? 'ok' : 'fail'}`, 303);
  }
  return NextResponse.redirect(`${site()}/pricing?pay=${result === 'cancel' ? 'cancel' : 'fail'}`, 303);
}
export async function GET() { return NextResponse.redirect(`${site()}/pricing`, 303); }
