import { DISTRICTS, GENDER } from './config';

const toAscii = (s) => String(s ?? '').replace(/[০-৯]/g, (c) => '০১২৩৪৫৬৭৮৯'.indexOf(c));

export function normalizePhone(v) {
  let s = toAscii(v).replace(/[\s-]/g, '');
  if (s.startsWith('+880')) s = '0' + s.slice(4);
  else if (s.startsWith('880')) s = '0' + s.slice(3);
  return /^01[3-9]\d{8}$/.test(s) ? s : null;
}

export function validateBiodata(f) {
  const data = {
    gender: String(f.get('gender') || ''),
    age: parseInt(toAscii(f.get('age')), 10),
    district: String(f.get('district') || ''),
    profession: String(f.get('profession') || '').trim(),
    education: String(f.get('education') || '').trim(),
    about: String(f.get('about') || '').trim(),
  };
  const rawPhone = String(f.get('phone') || '').trim();
  const phone = rawPhone ? normalizePhone(rawPhone) : null;
  let error = null;
  if (!GENDER[data.gender]) error = 'পাত্র/পাত্রী নির্বাচন করুন।';
  else if (!(data.age >= 18 && data.age <= 80)) error = 'বয়স ১৮ থেকে ৮০ এর মধ্যে হতে হবে।';
  else if (!DISTRICTS.includes(data.district)) error = 'সঠিক জেলা নির্বাচন করুন।';
  else if (data.profession.length < 2 || data.profession.length > 100) error = 'পেশা ২–১০০ অক্ষরের মধ্যে লিখুন।';
  else if (data.education.length < 2 || data.education.length > 100) error = 'শিক্ষাগত যোগ্যতা ২–১০০ অক্ষরের মধ্যে লিখুন।';
  else if (data.about.length < 20 || data.about.length > 2000) error = 'নিজের সম্পর্কে ২০–২০০০ অক্ষর লিখুন।';
  else if (rawPhone && !phone) error = 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন ০১৭XXXXXXXX)।';
  return { data, phone, error };
}
