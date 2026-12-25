import Link from 'next/link';

export default function Home() {
  return (<>
    <section className="hero" style={{ margin: '-28px -16px 28px', padding: '56px 16px' }}>
      <div className="wrap">
        <h1>শরীয়তসম্মত উপায়ে সঠিক জীবনসঙ্গী খুঁজুন</h1>
        <p>বায়োডাটা তৈরি এবং খোঁজা সম্পূর্ণ বিনামূল্যে। শুধু পছন্দের বায়োডাটার অভিভাবকের ফোন নম্বর দেখতে একটি কানেকশন লাগে।</p>
        <div className="row">
          <Link href="/biodata/new" className="btn">বায়োডাটা তৈরি করুন</Link>
          <Link href="/biodata" className="btn out">বায়োডাটা দেখুন</Link>
        </div>
      </div>
    </section>
    <div className="grid">
      <div className="card"><h3>১. বিনামূল্যে বায়োডাটা</h3><p className="mute">ফর্ম পূরণ করে জমা দিন। অ্যাডমিন যাচাই করে অনুমোদন দিলে তা সবার জন্য দৃশ্যমান হবে।</p></div>
      <div className="card"><h3>২. বিনামূল্যে সার্চ</h3><p className="mute">পাত্র/পাত্রী, বয়স ও জেলা অনুযায়ী ফিল্টার করে পছন্দের বায়োডাটা খুঁজুন।</p></div>
      <div className="card"><h3>৩. কানেকশন দিয়ে যোগাযোগ</h3><p className="mute">একটি কানেকশনে একজন অভিভাবকের নম্বর পাবেন। একবার আনলক করলে আবার দেখতে কোনো খরচ নেই।</p></div>
    </div>
  </>);
}
