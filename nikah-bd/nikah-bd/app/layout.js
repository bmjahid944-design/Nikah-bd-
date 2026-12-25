import { Noto_Sans_Bengali } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import Header from '@/components/Header';

const font = Noto_Sans_Bengali({ subsets: ['bengali', 'latin'], weight: ['400', '600', '700'], display: 'swap' });

export const metadata = {
  title: 'নিকাহ বিডি – ইসলামিক বিবাহ বায়োডাটা',
  description: 'বাংলাদেশি মুসলিমদের জন্য নিরাপদ ও শরীয়তসম্মত বিবাহ বায়োডাটা প্ল্যাটফর্ম।',
};
const links = [['about','আমাদের সম্পর্কে'],['contact','যোগাযোগ'],['terms','শর্তাবলী'],['privacy','গোপনীয়তা নীতি'],['refund','রিফান্ড নীতি'],['faq','সাধারণ প্রশ্ন']];

export default function RootLayout({ children }) {
  return (
    <html lang="bn">
      <body className={font.className}>
        <Header />
        <main><div className="wrap">{children}</div></main>
        <footer><div className="wrap">{links.map(([s, t]) => <Link key={s} href={`/${s}`}>{t}</Link>)}</div></footer>
      </body>
    </html>
  );
}
