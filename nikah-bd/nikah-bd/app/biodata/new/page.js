import { supabaseServer } from '@/lib/supabase';
import BiodataForm from '@/components/BiodataForm';

export const metadata = { title: 'বায়োডাটা তৈরি / সম্পাদনা' };
export default async function NewBiodata() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const { data: mine } = await sb.from('biodatas').select('*').eq('user_id', user.id).maybeSingle();
  return (<>
    <h1>{mine ? 'আমার বায়োডাটা সম্পাদনা' : 'বায়োডাটা তৈরি করুন'}</h1>
    <p className="mute">অ্যাডমিন যাচাই করে অনুমোদন দেওয়ার পর বায়োডাটা সবার জন্য দৃশ্যমান হবে।</p>
    <BiodataForm initial={mine} />
  </>);
}
