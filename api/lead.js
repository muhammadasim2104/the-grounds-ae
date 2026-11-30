import { leadEmailHtml } from './lead-email.js';
import { trackingFromRequest } from './_lib/tracking.js';

const attempts = new Map();

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ok:false});
  const ip=String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now=Date.now(); const prior=attempts.get(ip) || []; const recent=prior.filter(time=>now-time<60000);
  if(recent.length>=5) return res.status(429).json({ok:false});
  recent.push(now); attempts.set(ip,recent);
  if(attempts.size>1000) for(const [address,times] of attempts) if(now-times[times.length-1]>60000) attempts.delete(address);
  const {name, email, phone, website, country_code, customer_role, message} = req.body || {};
  if (website) return res.status(200).json({ok:true});
  if (typeof name !== 'string' || name.trim().length < 2 || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof phone !== 'string' || phone.replace(/\D/g,'').length < 6 || typeof country_code !== 'string' || !/^\+[0-9]{1,4}$/.test(country_code) || !['buyer','broker'].includes(customer_role) || (message != null && typeof message !== 'string')) return res.status(400).json({ok:false});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(503).json({ok:false});
  const clean = s => s.trim().slice(0, 300);
  const tracking = trackingFromRequest(req, req.body || {});
  const pageUrl = String(req.body.page || '').slice(0, 500);
  const userMessage = String(message || '').trim().slice(0, 2000);
  const attributionBlock = [
    'Source channel: ' + tracking.source_channel,
    'Source term: ' + tracking.source_term,
    'IP: ' + tracking.ip,
    'Country: ' + tracking.country,
    'Device: ' + tracking.device,
    tracking.utm_source ? 'UTM source: ' + tracking.utm_source : '',
    tracking.utm_medium ? 'UTM medium: ' + tracking.utm_medium : '',
    tracking.utm_campaign ? 'UTM campaign: ' + tracking.utm_campaign : '',
    tracking.referrer ? 'Referrer: ' + tracking.referrer : '',
    tracking.landing_page ? 'Landing page: ' + tracking.landing_page : '',
  ].filter(Boolean).join('\n');
  const lead={
    full_name:clean(name),
    email:clean(email).toLowerCase(),
    phone:country_code+' '+clean(phone),
    customer_role,
    source:'contact_form',
    status:'new',
    message:[
      'Project inquiry: The Grounds by Aldar',
      'Slug: the-grounds-by-aldar',
      'Site: https://the-grounds.ae',
      'Page URL: ' + pageUrl,
      'I am a: ' + customer_role,
      'Message: ' + userMessage,
      '',
      '--- Attribution ---',
      attributionBlock,
    ].join('\n'),
  };
  try {
    const saved=await fetch(url.replace(/\/$/,'')+'/rest/v1/leads',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(lead)});
    if(!saved.ok) return res.status(500).json({ok:false});
    if(process.env.RESEND_API_KEY && (process.env.LEAD_FORWARD_EMAIL || process.env.CONTACT_INBOX)) {
      const submittedAt = new Date();
      const mail=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.RESEND_FROM_EMAIL || 'The Upsides <noreply@theupsides.ae>',to:[process.env.LEAD_FORWARD_EMAIL || process.env.CONTACT_INBOX],subject:'The Grounds by Aldar - New Lead',html:leadEmailHtml(lead,userMessage,pageUrl,submittedAt,tracking),text:[`New project inquiry`,`Name: ${lead.full_name}`,`Email: ${lead.email}`,`Phone: ${lead.phone}`,`Source channel: ${tracking.source_channel}`,`Source term: ${tracking.source_term}`,`IP: ${tracking.ip}`,`Country: ${tracking.country}`,`Device: ${tracking.device}`,lead.message].join('\n')})});
      if(!mail.ok) console.error('Lead saved, email delivery failed:',mail.status);
    }
    return res.status(200).json({ok:true});
  } catch { return res.status(500).json({ok:false}); }
}