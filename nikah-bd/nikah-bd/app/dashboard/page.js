import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase';
import { GENDER } from '@/lib/config';

export const metadata = { title: 'ড্যাশবোর্ড' };
export const dynamic = 'force-dynamic';

export default async function Dashboard({ searchParams }) {
  const { pay, saved } = await searchParams;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: w } = await sb.from('wallets').select('connections,premium_until').eq('user_id', user.id).maybeSingle();
  const { data: mine } = await sb.from('biodatas').select('id,approved').eq('user_id', user.id).maybeSingle();
  const { data: unlocked } = await sb.from('unlocked_contacts')
    .select('unlocked_at, biodatas(id,gender,age,district,profession)').order('unlocked_at', { ascending: false });
  const premium = w?.premium_until && new Date(w.premium_until) > new Date();

  return (<>
    <h1>ড্যাশবোর্ড</h1>
    {pay === 'ok' && <div className="msg ok">পেমেন্ট সফল হয়েছে। আপনার অ্যাকাউন্টে যোগ হয়েছে।</div>}
    {pay === 'fail' && <div className="msg err">পেমেন্ট যাচাই করা যায়নি। টাকা কাটা হয়ে থাকলে যোগাযোগ করুন।</div>}
    {saved && <div className="msg ok">বায়োডাটা জমা হয়েছে। অ্যাডমিনের অনুমোদনের পর তা প্রকাশিত হবে।</div>}
    <div className="grid">
      <div className="card"><h3>অবশিষ্ট কানেকশন</h3><p className="phone">{w?.connections ?? 0}</p>
        {premium && <p className="tag">প্রিমিয়াম: {new Date(w.premium_until).toLocaleDateString('bn-BD')} পর্যন্ত</p>}
        <p><Link className="btn sm" href="/pricing">কানেকশন কিনুন</Link></p></div>
      <div className="card"><h3>আমার বায়োডাটা</h3>
        <p className="mute">{mine ? (mine.approved ? 'অনুমোদিত ও প্রকাশিত' : 'অনুমোদনের অপেক্ষায়') : 'এখনো তৈরি করা হয়নি'}</p>
        <p><Link className="btn sm out" href="/biodata/new">{mine ? 'বায়োডাটা সম্পাদনা' : 'বায়োডাটা তৈরি'}</Link></p></div>
    </div>
    <h2>আনলক করা বায়োডাটা</h2>
    {!unlocked?.length ? <p className="mute">এখনো কোনো যোগাযোগ আনলক করা হয়নি। <Link href="/biodata">বায়োডাটা খুঁজুন</Link></p> : (
      <div className="grid">{unlocked.filter((u) => u.biodatas).map((u) => (
        <Link key={u.biodatas.id} href={`/biodata/${u.biodatas.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="card"><span className="tag">{GENDER[u.biodatas.gender]}</span>
            <h3>বয়স {u.biodatas.age} · {u.biodatas.district}</h3>
            <div className="mute">{u.biodatas.profession}<br />নম্বর দেখতে ক্লিক করুন (কোনো খরচ নেই)</div></div>
        </Link>))}</div>)}
  </>);
}
