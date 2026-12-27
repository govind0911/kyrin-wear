import {GlassLink} from '@/components/glass-link';
import {launchSettings} from '@/lib/launch';
import {seo} from '@/lib/seo';
export const metadata=seo('Contact','Contact Kyrin Wear about the first drop, launch updates and support.','/contact');
export default async function Contact(){
 const launch=await launchSettings();
  return <main className="info-page"><div className="info-header"><div className="eyebrow">KYRIN WEAR / Customer care</div><h1>Contact Us</h1></div>
    <div className="prose"><p>For questions about products, orders or returns, reach out through one of the channels below.</p></div>
    <div className="contact-grid"><a href="mailto:govindsb2007@gmail.com"><strong>Email</strong><span>Send us an email</span></a>
      <a href="https://wa.me/919497630254"><strong>WhatsApp</strong><span>Message our team</span></a>
      <a href={launch.instagram}><strong>Instagram</strong><span>Visit our profile</span></a></div>
    <nav className="info-links"><GlassLink href="/services">Services & Support</GlassLink><GlassLink href="/track">Track an order</GlassLink></nav>
  </main>;
}
