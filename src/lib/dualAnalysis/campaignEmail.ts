/**
 * The email body for a launch message: plain text turned into a simple, safe HTML email, with a working unsubscribe link. The text part carries
 * the same link, so a plain-text reader can opt out too. Nothing from the lead or the settings is trusted as markup: all text is escaped first and
 * only http(s) addresses are turned into links.
 */

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const URL_PATTERN = /https?:\/\/[^\s<>"]+/g;
const TRAILING = /[.,;:!?)]+$/;

/** Escaped text with its addresses made into links. Trailing punctuation stays outside the link. */
function linkify(escaped: string): string {
  return escaped.replace(URL_PATTERN, (match) => {
    const trail = match.match(TRAILING)?.[0] ?? '';
    const url = trail ? match.slice(0, -trail.length) : match;
    return `<a href="${url}" style="color:#2563eb;">${url}</a>${trail}`;
  });
}

export function buildCampaignEmail(body: string, unsubscribeUrl: string, previewText?: string): { html: string; text: string } {
  const preheader = previewText?.trim()
    ? `<div style="display:none!important;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(previewText.trim())}</div>`
    : '';
  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:32px 24px;color:#1a1a1a;line-height:1.7;font-size:15px;">
  ${preheader}
  <div style="white-space:pre-wrap;">${linkify(escapeHtml(body))}</div>
  <hr style="border:none;border-top:1px solid #e5e7eb;margin:32px 0;">
  <p style="font-size:12px;color:#6b7280;"><a href="${escapeHtml(unsubscribeUrl)}" style="color:#6b7280;">Unsubscribe</a></p>
</body>
</html>`;
  return { html, text: `${body}\n\nUnsubscribe: ${unsubscribeUrl}` };
}
