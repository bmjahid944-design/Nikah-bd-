import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase';
import { logout } from '@/app/login/actions';

export default async function Header() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const admin = user ? !!(await sb.rpc('is_admin')).data : false;
  return (
    <header className="top"><div className="wrap">
      <Link href="/" className="logo">🌙 নিকাহ বিডি</Link>
      <nav>
        <Link href="/biodata">বায়োডাটা খুঁজুন</Link>
        <Link href="/pricing">প্যাকেজ</Link>
        {user ? (<>
          <Link href="/biodata/new">আমার বায়োডাটা</Link>
          <Link href="/dashboard">ড্যাশবোর্ড</Link>
          {admin && <Link href="/admin">অ্যাডমিন</Link>}
          <form action={logout}><button type="submit">লগআউট</button></form>
        </>) : (<>
          <Link href="/login">লগইন</Link>
          <Link href="/login?mode=signup" className="btn sm">সাইন আপ</Link>
        </>)}
      </nav>
    </div></header>
  );
}
