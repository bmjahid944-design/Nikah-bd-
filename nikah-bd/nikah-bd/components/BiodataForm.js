'use client';
import { useActionState } from 'react';
import { saveBiodata } from '@/app/biodata/new/actions';
import { DISTRICTS, GENDER } from '@/lib/config';

export default function BiodataForm({ initial }) {
  const [state, action, pending] = useActionState(saveBiodata, null);
  const v = initial || {};
  return (
    <form action={action} className="narrow">
      <label htmlFor="gender">আমি</label>
      <select id="gender" name="gender" required defaultValue={v.gender || ''}>
        <option value="" disabled>নির্বাচন করুন</option>
        {Object.entries(GENDER).map(([k, t]) => <option key={k} value={k}>{k === 'groom' ? 'পাত্র (বর)' : 'পাত্রী (কনে)'}</option>)}
      </select>
      <label htmlFor="age">বয়স</label>
      <input id="age" name="age" type="number" min={18} max={80} required defaultValue={v.age} />
      <label htmlFor="district">জেলা</label>
      <select id="district" name="district" required defaultValue={v.district || ''}>
        <option value="" disabled>নির্বাচন করুন</option>
        {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
      </select>
      <label htmlFor="profession">পেশা</label>
      <input id="profession" name="profession" required minLength={2} maxLength={100} defaultValue={v.profession} />
      <label htmlFor="education">শিক্ষাগত যোগ্যতা</label>
      <input id="education" name="education" required minLength={2} maxLength={100} defaultValue={v.education} />
      <label htmlFor="about">নিজের সম্পর্কে ও পরিবার</label>
      <textarea id="about" name="about" rows={6} required minLength={20} maxLength={2000} defaultValue={v.about} />
      <label htmlFor="phone">অভিভাবকের মোবাইল নম্বর</label>
      <input id="phone" name="phone" type="tel" inputMode="tel" placeholder="০১৭XXXXXXXX" required={!initial}
        pattern="[+]?[0-9০-৯ -]{11,16}" />
      <p className="mute">{initial ? 'নম্বর বদলাতে চাইলে নতুন নম্বর লিখুন, না চাইলে ফাঁকা রাখুন। ' : ''}নম্বরটি কখনো প্রকাশ্যে দেখানো হয় না; শুধু কানেকশন ব্যবহার করে আনলক করলেই দেখা যায়।</p>
      {initial && <p className="mute">বায়োডাটা সম্পাদনা করলে তা আবার অনুমোদনের জন্য অপেক্ষমাণ থাকবে।</p>}
      {state?.error && <div className="msg err">{state.error}</div>}
      <p><button className="btn" disabled={pending}>{pending ? 'জমা হচ্ছে…' : 'বায়োডাটা জমা দিন'}</button></p>
    </form>
  );
}
