import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase';
import { GENDER } from '@/lib/config';
import { approve, reject } from './actions';

export const metadata = { title: 'অ্যাডমিন' };
export const dynamic = 'force-dynamic';

export default async function Admin() {
  const sb = await supabaseServer();
  const { data: ok } = await sb.rpc('is_admin');
  if (!ok) redirect('/');
  const { data: rows } = await sb.from('biodatas').select('*').eq('approved', false).order('created_at');
  return (<>
    <h1>অনুমোদনের অপেক্ষায় বায়োডাটা ({rows?.length || 0})</h1>
    {!rows?.length && <p className="mute">কোনো অপেক্ষমাণ বায়োডাটা নেই।</p>}
    <div className="grid">{rows?.map((b) => (
      <div className="card" key={b.id}>
        <span className="tag">{GENDER[b.gender]}</span>
        <h3>বয়স {b.age} · {b.district}</h3>
        <p className="mute"><b>পেশা:</b> {b.profession}<br /><b>শিক্ষা:</b> {b.education}</p>
        <p style={{ whiteSpace: 'pre-wrap' }}>{b.about}</p>
        <div className="row">
          <form action={approve}><input type="hidden" name="id" value={b.id} /><button className="btn sm">অনুমোদন</button></form>
          <form action={reject}><input type="hidden" name="id" value={b.id} /><button className="btn sm red">বাতিল</button></form>
        </div>
      </div>))}</div>
  </>);
}
