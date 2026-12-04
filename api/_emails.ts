/* ──────────────────────────────────────────────────────────────
 * Contact form emails: the thank-you sent to the visitor and the
 * notification sent to me. Table layout + inline styles so they
 * hold up in Gmail, Outlook and Apple Mail; light by default with
 * a dark variant for clients that honour prefers-color-scheme.
 * (Leading underscore keeps Vercel from deploying this as a route.)
 * ────────────────────────────────────────────────────────────── */

const SITE_URL = (process.env.SITE_URL || "https://sir-p.codes").replace(/\/$/, "");
const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");
const TIME_ZONE = process.env.CONTACT_TIMEZONE || "Africa/Lagos";

const LINKS = [
  { label: SITE_HOST, href: SITE_URL },
  { label: "GitHub", href: "https://github.com/ShinobiKoda" },
  { label: "X", href: "https://x.com/sirp_xo" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/praise-adebiyi-b8bb72287/" },
];

// Site palette (light theme), so the emails feel like the portfolio.
const C = {
  page: "#edebe7",
  card: "#faf9f7",
  border: "#dedbd5",
  rule: "#e8e5e0",
  fg: "#2a2926",
  muted: "#6b6862",
  faint: "#9c9891",
  accent: "#c25a24",
};
const SANS = "'Hanken Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "'Geist Mono','SFMono-Regular',Menlo,Consolas,monospace";

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Escaped text with line breaks kept (pre-wrap is patchy in Outlook). */
const multiline = (s: string) => esc(s.trim()).replace(/\r?\n/g, "<br />");

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

const received = (d = new Date()) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
    timeZoneName: "short",
  }).format(d);

/* ─── Shared pieces ──────────────────────────────────────────── */

/** Small mono eyebrow, styled like the site's "01 — projects". */
const eyebrow = (index: string, text: string) => `
  <p style="margin:0 0 14px; font-family:${MONO}; font-size:12px; line-height:1; letter-spacing:0.02em; color:${C.faint};" class="faint">
    <span style="color:${C.accent};" class="accent">${index}</span> &mdash; ${text}
  </p>`;

const heading = (text: string) => `
  <h1 style="margin:0 0 18px; font-family:${SANS}; font-size:28px; line-height:1.2; font-weight:600; letter-spacing:-0.02em; color:${C.fg};" class="fg">${text}</h1>`;

const para = (html: string, last = false) => `
  <p style="margin:0 0 ${last ? 0 : 16}px; font-family:${SANS}; font-size:16px; line-height:1.65; color:${C.fg};" class="fg">${html}</p>`;

const rule = `
  <tr><td style="padding:0 40px;" class="px"><div style="height:1px; line-height:1px; font-size:0; background:${C.rule};" class="rule">&nbsp;</div></td></tr>`;

function layout({ preheader, body, footer }: { preheader: string; body: string; footer: string }) {
  const links = LINKS.map(
    (l) =>
      `<a href="${l.href}" style="color:${C.muted}; text-decoration:none;" class="muted">${esc(l.label)}</a>`,
  ).join(`<span style="color:${C.faint};" class="faint">&nbsp;&nbsp;&middot;&nbsp;&nbsp;</span>`);

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>${esc(SITE_HOST)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600&family=Geist+Mono:wght@400&display=swap" rel="stylesheet" />
  <style>
    body { margin:0; padding:0; -webkit-text-size-adjust:100%; }
    a { color:${C.accent}; }
    .logo-dark { display:none; }
    @media (max-width: 600px) {
      .px { padding-left:24px !important; padding-right:24px !important; }
      h1 { font-size:24px !important; }
    }
    @media (prefers-color-scheme: dark) {
      .page { background:#131312 !important; }
      .card { background:#1a1a18 !important; border-color:#2b2a27 !important; }
      .rule { background:#2b2a27 !important; }
      .fg { color:#e9e7e2 !important; }
      .muted { color:#9c9a94 !important; }
      .faint { color:#64625d !important; }
      .accent { color:#ec8a4f !important; }
      .quote { border-color:#ec8a4f !important; }
      .btn { background:#e9e7e2 !important; }
      .btn a { color:#131312 !important; }
      .logo-light { display:none !important; }
      .logo-dark { display:inline-block !important; }
    }
  </style>
</head>
<body style="margin:0; padding:0; background:${C.page};" class="page">
  <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">${esc(preheader)}&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;&#8203;&nbsp;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};" class="page">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; background:${C.card}; border:1px solid ${C.border}; border-radius:10px;" class="card">
          <tr>
            <td style="padding:32px 40px 28px;" class="px">
              <a href="${SITE_URL}" style="text-decoration:none;">
                <img src="${SITE_URL}/images/email/sirp-mark.png" width="38" height="32" alt="Sir P" class="logo-light" style="display:inline-block; border:0; vertical-align:middle;" />
                <img src="${SITE_URL}/images/email/sirp-mark-light.png" width="38" height="32" alt="Sir P" class="logo-dark" style="border:0; vertical-align:middle;" />
                <span style="font-family:${MONO}; font-size:14px; color:${C.fg}; vertical-align:middle; padding-left:8px;" class="fg">sir-p</span>
              </a>
            </td>
          </tr>
          ${rule}
          <tr>
            <td style="padding:36px 40px 40px;" class="px">${body}</td>
          </tr>
          ${rule}
          <tr>
            <td style="padding:24px 40px 28px;" class="px">
              <p style="margin:0 0 10px; font-family:${MONO}; font-size:12px; line-height:1.6;">${links}</p>
              <p style="margin:0; font-family:${SANS}; font-size:12px; line-height:1.6; color:${C.faint};" class="faint">${footer}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/* ─── Thank-you to the visitor ───────────────────────────────── */

export function thankYouEmail({ name, title, message }: { name: string; title: string; message: string }) {
  const first = firstName(name);
  const body = `
    ${eyebrow("01", "message received")}
    ${heading(`Thanks, ${esc(first)}.`)}
    ${para("Your message made it to my inbox. I read everything that comes through the site myself, and I&rsquo;ll get back to you as soon as I can.")}
    ${para("If you think of anything else in the meantime, just reply to this email.")}

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 32px;">
      <tr>
        <td style="border-left:2px solid ${C.accent}; padding:2px 0 2px 18px;" class="quote">
          <p style="margin:0 0 6px; font-family:${MONO}; font-size:12px; color:${C.faint};" class="faint">what you sent</p>
          <p style="margin:0 0 8px; font-family:${SANS}; font-size:15px; font-weight:600; line-height:1.5; color:${C.fg};" class="fg">${esc(title)}</p>
          <p style="margin:0; font-family:${SANS}; font-size:15px; line-height:1.65; color:${C.muted};" class="muted">${multiline(message)}</p>
        </td>
      </tr>
    </table>

    <p style="margin:0; font-family:${SANS}; font-size:16px; line-height:1.5; color:${C.fg};" class="fg">Talk soon,</p>
    <p style="margin:4px 0 0; font-family:${SANS}; font-size:16px; font-weight:600; line-height:1.5; color:${C.fg};" class="fg">Praise</p>
    <p style="margin:2px 0 0; font-family:${SANS}; font-size:13px; line-height:1.5; color:${C.muted};" class="muted">Full-stack engineer &amp; designer</p>`;

  const html = layout({
    preheader: `Got your message about "${title}". I'll be in touch soon.`,
    body,
    footer: `You&rsquo;re receiving this because you sent a message through the contact form on ${esc(SITE_HOST)}.`,
  });

  const text = [
    `Thanks, ${first}.`,
    "",
    "Your message made it to my inbox. I read everything that comes through the site myself, and I'll get back to you as soon as I can.",
    "",
    "If you think of anything else in the meantime, just reply to this email.",
    "",
    "What you sent:",
    title,
    message.trim(),
    "",
    "Talk soon,",
    "Praise",
    "",
    LINKS.map((l) => `${l.label}: ${l.href}`).join("\n"),
  ].join("\n");

  return { subject: `Thanks for reaching out, ${first}`, html, text };
}

/* ─── Notification to me ─────────────────────────────────────── */

export function notificationEmail({
  name,
  email,
  title,
  message,
}: {
  name: string;
  email: string;
  title: string;
  message: string;
}) {
  const first = firstName(name);
  const when = received();
  const replyHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${title}`)}`;

  const row = (label: string, value: string) => `
    <tr>
      <td width="96" valign="top" style="padding:7px 0; font-family:${MONO}; font-size:12px; line-height:1.6; color:${C.faint};" class="faint">${label}</td>
      <td valign="top" style="padding:7px 0; font-family:${SANS}; font-size:15px; line-height:1.5; color:${C.fg};" class="fg">${value}</td>
    </tr>`;

  const body = `
    ${eyebrow("new", "contact form")}
    ${heading(esc(title))}

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
      ${row("from", esc(name))}
      ${row("email", `<a href="mailto:${esc(email)}" style="color:${C.accent}; text-decoration:none;" class="accent">${esc(email)}</a>`)}
      ${row("received", esc(when))}
    </table>

    <p style="margin:0 0 10px; font-family:${MONO}; font-size:12px; color:${C.faint};" class="faint">message</p>
    <p style="margin:0 0 32px; font-family:${SANS}; font-size:16px; line-height:1.7; color:${C.fg};" class="fg">${multiline(message)}</p>

    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="background:${C.fg}; border-radius:6px;" class="btn">
          <a href="${replyHref}" style="display:inline-block; padding:12px 22px; font-family:${SANS}; font-size:14px; font-weight:600; color:${C.card}; text-decoration:none;">Reply to ${esc(first)} &rarr;</a>
        </td>
      </tr>
    </table>`;

  const html = layout({
    preheader: `${name}: ${message.trim().slice(0, 110)}`,
    body,
    footer: `Sent from the contact form on ${esc(SITE_HOST)}. Hitting reply goes straight to ${esc(email)}.`,
  });

  const text = [
    `New message from the contact form on ${SITE_HOST}`,
    "",
    `Subject:  ${title}`,
    `From:     ${name}`,
    `Email:    ${email}`,
    `Received: ${when}`,
    "",
    message.trim(),
  ].join("\n");

  return { subject: `New message: ${title} (from ${name})`, html, text };
}
