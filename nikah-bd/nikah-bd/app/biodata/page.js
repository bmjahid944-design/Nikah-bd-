import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase';
import { DISTRICTS, GENDER } from '@/lib/config';

export const metadata = { title: 'বায়োডাটা তালিকা' };
export const dynamic = 'force-dynamic';

export default async function List({ searchParams }) {
  const sp = await searchParams;
  const gender = GENDER[sp.gender] ? sp.gender : '';
  const min = parseInt(sp.min, 10), max = parseInt(sp.max, 10);
  const district = DISTRICTS.includes(sp.district) ? sp.district : '';

  const sb = await supabaseServer();
  // Phone is never selected here; it lives in guardian_contacts which the browser/anon key can't read.
  let q = sb.from('biodatas').select('id,gender,age,district,profession,education')
    .eq('approved', true).order('created_at', { ascending: false }).limit(60);
  if (gender) q = q.eq('gender', gender);
  if (min >= 18) q = q.gte('age', min);
  if (max <= 80) q = q.lte('age', max);
  if (district) q = q.eq('district', district);
  const { data: rows } = await q;

  return (<>
    <h1>বায়োডাটা তালিকা</h1>
    <form className="filter" method="get">
      <div><label>পাত্র/পাত্রী</label>
        <select name="gender" defaultValue={gender}><option value="">সব</option>
          {Object.entries(GENDER).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>
      <div><label>বয়স (থেকে)</label><input name="min" type="number" min={18} max={80} defaultValue={min >= 18 ? min : ''} /></div>
      <div><label>বয়স (পর্যন্ত)</label><input name="max" type="number" min={18} max={80} defaultValue={max <= 80 ? max : ''} /></div>
      <div><label>জেলা</label>
        <select name="district" defaultValue={district}><option value="">সব জেলা</option>
          {DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select></div>
      <button className="btn">খুঁজুন</button>
    </form>
    {!rows?.length ? <p className="mute">এই ফিল্টারে কোনো বায়োডাটা পাওয়া যায়নি। ফিল্টার বদলে আবার চেষ্টা করুন।</p> : (
      <div className="grid">{rows.map((b) => (
        <Link key={b.id} href={`/biodata/${b.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="card"><span className="tag">{GENDER[b.gender]}</span>
            <h3>বয়স {b.age} · {b.district}</h3>
            <div className="mute">{b.profession}<br />{b.education}</div></div>
        </Link>))}</div>)}
  </>);
}
