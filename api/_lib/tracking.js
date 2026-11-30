const clip = (value, max) => String(value ?? "").trim().slice(0, max);

export function clientIp(req) {
  const forwarded = req.headers?.["x-forwarded-for"] || req.headers?.["x-real-ip"];
  const ip = String(forwarded || req.socket?.remoteAddress || "").split(",")[0].trim();
  return ip || "unknown";
}

export function clientCountry(req, body = {}) {
  const header =
    req.headers?.["x-vercel-ip-country"] ||
    req.headers?.["cf-ipcountry"] ||
    body.geo_country ||
    body.country;
  const code = clip(header, 8).toUpperCase();
  return code || "Unknown";
}

export function parseDevice(userAgent) {
  const ua = String(userAgent || "");
  if (!ua) return "Unknown";
  if (/(ipad|tablet|playbook|silk)|(android(?!.*mobile))/i.test(ua)) return "Tablet";
  if (/mobile|iphone|ipod|android|iemobile|blackberry|opera mini/i.test(ua)) return "Mobile";
  return "Desktop";
}

export function buildSourceTerm(body = {}) {
  return (
    clip(body.source_term, 200) ||
    clip(body.utm_term, 200) ||
    clip(body.search_keyword, 200) ||
    clip(body.organic_keyword, 200) ||
    "Not provided"
  );
}

export function buildSourceChannel(body = {}) {
  return clip(body.traffic_channel || body.channel, 160) || "Direct";
}

export function trackingFromRequest(req, body = {}) {
  const ip = clientIp(req);
  const country = clientCountry(req, body);
  const device = parseDevice(req.headers?.["user-agent"]);
  const sourceChannel = buildSourceChannel(body);
  const sourceTerm = buildSourceTerm(body);

  return {
    ip,
    country,
    device,
    source_channel: sourceChannel,
    source_term: sourceTerm,
    utm_source: clip(body.utm_source, 120),
    utm_medium: clip(body.utm_medium, 120),
    utm_campaign: clip(body.utm_campaign, 160),
    utm_content: clip(body.utm_content, 200),
    referrer: clip(body.attribution_referrer || body.referrer, 500),
    landing_page: clip(body.attribution_landing_page || body.landing_page, 500),
  };
}