(function () {
  const KEY = "grounds_traffic_attribution";

  function clip(value, max) {
    return String(value ?? "").trim().slice(0, max);
  }

  function hostFromUrl(raw) {
    if (!raw) return "";
    try {
      return new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      return "";
    }
  }

  function searchKeywordFromReferrer(referrer) {
    try {
      const url = new URL(referrer);
      return clip(url.searchParams.get("q") || url.searchParams.get("p") || "", 160);
    } catch {
      return "";
    }
  }

  function classify(input) {
    const utmSource = clip(input.utm_source, 120).toLowerCase();
    const utmMedium = clip(input.utm_medium, 120).toLowerCase();
    const utmCampaign = clip(input.utm_campaign, 160);
    const utmTerm = clip(input.utm_term, 200);
    const utmContent = clip(input.utm_content, 200);
    const keyword = clip(input.keyword, 160);
    const referrer = clip(input.referrer, 500);
    const refHost = hostFromUrl(referrer);
    const hasPaidId = Boolean(input.has_paid_click_id);
    const combo = `${utmSource} ${utmMedium}`;

    let label = "Direct";
    let channel = "direct";

    if (hasPaidId || /(cpc|ppc|paid|display|retarget|adwords|ads)/.test(combo)) {
      label = utmSource ? `${utmSource} (paid)` : "Paid";
      channel = "paid";
    } else if (/(email|newsletter|e-mail)/.test(combo)) {
      label = "Email";
      channel = "email";
    } else if (/(social|instagram|facebook|linkedin|tiktok)/.test(combo) ||
      /(facebook|instagram|linkedin|twitter|x\.com|tiktok|youtube|reddit)\./.test(refHost)) {
      label = utmSource ? `${utmSource} (social)` : "Social";
      channel = "social";
    } else if (/(google|bing|yahoo|duckduckgo|ecosia|baidu)\./.test(refHost)) {
      const name = refHost.split(".")[0];
      label = name.charAt(0).toUpperCase() + name.slice(1) + " organic";
      channel = "organic_search";
    } else if (utmSource || utmMedium || utmCampaign) {
      label = [utmSource, utmMedium].filter(Boolean).join(" / ") || "Campaign";
      channel = "campaign";
    } else if (referrer) {
      label = refHost ? `Referral (${refHost})` : "Referral";
      channel = "referral";
    }

    const sourceTerm = utmTerm || keyword || (channel === "organic_search" ? searchKeywordFromReferrer(referrer) : "");

    return {
      channel,
      traffic_channel: label,
      utm_source: clip(input.utm_source, 120),
      utm_medium: clip(input.utm_medium, 120),
      utm_campaign: utmCampaign,
      utm_term: utmTerm,
      utm_content: utmContent,
      search_keyword: keyword,
      source_term: sourceTerm,
      referrer,
      landing_page: clip(input.landing_page, 500),
    };
  }

  function readStored() {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.traffic_channel) return parsed;
    } catch (_) {
      /* ignore */
    }
    return null;
  }

  function writeStored(data) {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(data));
    } catch (_) {
      /* ignore */
    }
  }

  function capture() {
    const existing = readStored();
    if (existing) return existing;

    const params = new URLSearchParams(window.location.search);
    const attribution = classify({
      utm_source: params.get("utm_source"),
      utm_medium: params.get("utm_medium"),
      utm_campaign: params.get("utm_campaign"),
      utm_term: params.get("utm_term"),
      utm_content: params.get("utm_content"),
      keyword: params.get("keyword") || params.get("kw") || searchKeywordFromReferrer(document.referrer),
      referrer: document.referrer || "",
      landing_page: window.location.href,
      has_paid_click_id: Boolean(
        params.get("gclid") || params.get("fbclid") || params.get("msclkid") || params.get("ttclid"),
      ),
    });

    writeStored(attribution);
    return attribution;
  }

  function getForSubmit() {
    const a = capture();
    return {
      traffic_channel: a.traffic_channel,
      channel: a.channel,
      utm_source: a.utm_source || "",
      utm_medium: a.utm_medium || "",
      utm_campaign: a.utm_campaign || "",
      utm_term: a.utm_term || "",
      utm_content: a.utm_content || "",
      search_keyword: a.search_keyword || "",
      source_term: a.source_term || "",
      attribution_referrer: a.referrer || "",
      attribution_landing_page: a.landing_page || "",
    };
  }

  window.groundsAttribution = { capture, getForSubmit };
  capture();
})();