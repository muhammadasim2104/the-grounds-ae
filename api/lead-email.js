const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function leadEmailHtml(lead, message, page, submittedAt, tracking = {}) {
  const fields = [
    ['Name', lead.full_name],
    ['Email', lead.email, `mailto:${lead.email}`],
    ['Phone', lead.phone, `tel:${lead.phone.replace(/[^+\d]/g, '')}`],
    ['I am a', lead.customer_role === 'broker' ? 'Broker' : 'Buyer'],
    ['Project', 'The Grounds by Aldar'],
    ['Message', message || 'Not provided'],
    ['Page URL', page || 'https://the-grounds.ae/', /^https:\/\/the-grounds\.ae(?:\/|$)/.test(page) ? page : null],
    ['Source channel', tracking.source_channel || 'Direct'],
    ['Source term', tracking.source_term || 'Not provided'],
    ['IP address', tracking.ip],
    ['Country', tracking.country],
    ['Device', tracking.device],
    ['UTM source', tracking.utm_source],
    ['UTM medium', tracking.utm_medium],
    ['UTM campaign', tracking.utm_campaign],
    ['Referrer', tracking.referrer],
    ['Landing page', tracking.landing_page],
    ['Timestamp', new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Dubai', dateStyle:'medium', timeStyle:'short'}).format(submittedAt) + ' Dubai time']
  ];
  const rows = fields
    .filter(([, value]) => value != null && String(value).trim() !== '')
    .map(([label,value,href],i)=>`<tr><td style="padding:12px 16px;background:${i%2?'#ffffff':'#f9f6f0'};border-bottom:1px solid #ddd4c4;width:38%;vertical-align:top;font-family:Georgia,'Times New Roman',serif;font-size:13px;color:#5c6b62;letter-spacing:.02em">${escapeHtml(label)}</td><td style="padding:12px 16px;background:${i%2?'#ffffff':'#f9f6f0'};border-bottom:1px solid #ddd4c4;vertical-align:top;font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#1a2b24;word-break:break-word">${href?`<a href="${escapeHtml(href)}" style="color:#0b2118;text-decoration:underline">${escapeHtml(value)}</a>`:escapeHtml(value)}</td></tr>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New project inquiry</title></head><body style="margin:0;padding:0;background:#f0ebe0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f0ebe0;padding:24px 12px"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#fff;border:1px solid #ddd4c4"><tr><td style="background:#0b2118;padding:28px 28px 24px;border-bottom:3px solid #c5a059"><a href="https://theupsides.ae" style="display:inline-block;text-decoration:none"><img src="https://theupsides.ae/brand/logos/footer-logo-cream-400.png" alt="The Upsides" width="200" style="display:block;width:200px;height:auto;border:0"></a><h1 style="margin:18px 0 0;font-family:Georgia,serif;font-weight:500;font-size:24px;line-height:1.25;color:#f9f6f0">New project inquiry</h1><p style="margin:8px 0 0;font-family:Georgia,serif;font-size:15px;color:#efe6d4">The Grounds by Aldar</p></td></tr><tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table></td></tr><tr><td style="padding:20px 28px 28px;background:#f9f6f0;border-top:1px solid #ddd4c4"><p style="margin:0;font-family:Georgia,serif;font-size:13px;line-height:1.5;color:#5c6b62">A sales advisor should follow up with this lead promptly.</p><p style="margin:12px 0 0;font-family:Georgia,serif;font-size:12px"><a href="https://theupsides.ae" style="color:#8b6f35;text-decoration:none">theupsides.ae</a></p></td></tr></table></td></tr></table></body></html>`;
}