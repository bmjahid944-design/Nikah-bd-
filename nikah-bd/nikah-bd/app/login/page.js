import Link from 'next/link';
import AuthForm from '@/components/AuthForm';

export const metadata = { title: 'লগইন / সাইন আপ' };
export default async function LoginPage({ searchParams }) {
  const { mode } = await searchParams;
  const signup = mode === 'signup';
  return (<>
    <h1>{signup ? 'নতুন অ্যাকাউন্ট খুলুন' : 'লগইন'}</h1>
    <AuthForm key={mode} mode={signup ? 'signup' : 'login'} />
    <p className="mute">{signup ? <>আগে থেকেই অ্যাকাউন্ট আছে? <Link href="/login">লগইন করুন</Link></>
      : <>অ্যাকাউন্ট নেই? <Link href="/login?mode=signup">সাইন আপ করুন</Link></>}</p>
  </>);
}
