import { PACKAGES } from '@/lib/config';
import { buy } from './actions';

export const metadata = { title: 'প্যাকেজ ও মূল্য' };
const MSG = {
  fail: 'পেমেন্ট ব্যর্থ হয়েছে। আপনার টাকা কাটা না গেলে আবার চেষ্টা করুন।',
  cancel: 'আপনি পেমেন্ট বাতিল করেছেন।',
  error: 'পেমেন্ট শুরু করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।',
  rate: 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
};
const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

export default async function Pricing({ searchParams }) {
  const { pay } = await searchParams;
  return (<>
    <h1>প্যাকেজ ও মূল্য</h1>
    <p className="mute">বায়োডাটা তৈরি ও সার্চ বিনামূল্যে। একটি কানেকশনে একজন অভিভাবকের নম্বর দেখা যায়। বড় প্যাকেজে প্রতি কানেকশনের দাম কম।</p>
    {MSG[pay] && <div className="msg err">{MSG[pay]}</div>}
    <div className="grid">
      {Object.values(PACKAGES).map((p) => (
        <div key={p.id} className={p.id === 'premium' ? 'card hl' : 'card'}>
          <h3>{p.label}</h3>
          <p className="phone">৳{bn(p.price)}</p>
          <p className="mute">{p.id === 'premium' ? '৯০ দিন সীমাহীন যোগাযোগ আনলক' : `প্রতি কানেকশন ৳${bn(p.price / p.connections)}`}</p>
          <form action={buy}><input type="hidden" name="pkg" value={p.id} />
            <button className="btn">কিনুন</button></form>
        </div>))}
    </div>
  </>);
}
