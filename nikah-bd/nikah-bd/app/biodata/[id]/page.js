import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase';
import { GENDER, UUID_RE } from '@/lib/config';
import { unlock } from './actions';

export const dynamic = 'force-dynamic';
const ERR = {
  no_connections: 'আপনার কোনো কানেকশন নেই। প্যাকেজ কিনে আবার চেষ্টা করুন।',
  not_found: 'এই বায়োডাটা পাওয়া যায়নি।',
  no_phone: 'এই বায়োডাটার ফোন নম্বর পাওয়া যায়নি।',
  rate: 'অনেক দ্রুত চেষ্টা করা হয়েছে। এক মিনিট পর আবার চেষ্টা করুন।',
  fail: 'কিছু ভুল হয়েছে। আবার চেষ্টা করুন।',
};

export default async function Detail({ params, searchParams }) {
  const { id } = await params;
  const { e } = await searchParams;
  if (!UUID_RE.test(id)) notFound();
  const sb = await supabaseServer();
  const { data: b } = await sb.from('biodatas').select('*').eq('id', id).maybeSingle();
  if (!b) notFound();

  const { data: { user } } = await sb.auth.getUser();
  const own = user && b.user_id === user.id;
  let phone = null;
  if (user && b.approved && !own) {
    const { data: u } = await sb.from('unlocked_contacts').select('biodata_id').eq('user_id', user.id).eq('biodata_id', id).maybeSingle();
    if (u) phone = (await sb.rpc('unlock_contact', { target_biodata: id })).data; // already unlocked: no charge
  }

  return (<div className="prose">
    <span className="tag">{GENDER[b.gender]}</span>
    <h1>বয়স {b.age} · {b.district}</h1>
    {!b.approved && <div className="msg err">এই বায়োডাটা এখনো অনুমোদনের অপেক্ষায় আছে।</div>}
    <div className="card">
      <p><b>পেশা:</b> {b.profession}</p>
      <p><b>শিক্ষাগত যোগ্যতা:</b> {b.education}</p>
      <p><b>নিজের সম্পর্কে:</b></p>
      <p style={{ whiteSpace: 'pre-wrap' }}>{b.about}</p>
    </div>
    <h2>অভিভাবকের যোগাযোগ</h2>
    {e && ERR[e] && <div className="msg err">{ERR[e]} {e === 'no_connections' && <Link href="/pricing">প্যাকেজ দেখুন</Link>}</div>}
    {own ? <p className="mute">এটি আপনার নিজের বায়োডাটা। <Link href="/biodata/new">সম্পাদনা করুন</Link></p>
      : phone ? <p className="phone"><a href={`tel:${phone}`}>{phone}</a></p>
      : !b.approved ? null
      : !user ? <p><Link className="btn" href="/login">লগইন করে যোগাযোগ দেখুন</Link></p>
      : <form action={unlock}><input type="hidden" name="id" value={id} />
          <button className="btn">যোগাযোগ দেখুন (১ কানেকশন)</button></form>}
  </div>);
}
