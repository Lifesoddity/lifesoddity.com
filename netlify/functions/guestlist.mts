// /api/guestlist: the guest list at the entrance's doors (src/scripts/entrance/guest.ts) sends an
// email here, and this adds it to the store's Shopify customer list, subscribed to email marketing
// and tagged "guest list", so every customer is in one place and the list can be emailed from
// Shopify. Someone already in the list is subscribed and tagged instead.
//
// It runs on Netlify as a server function, because it holds a private key: a private app made for
// the store in Shopify's Dev Dashboard (Admin API access "write_customers" and "read_customers",
// with protected customer data access to email). Its client ID and secret live in Netlify's
// environment variables, SHOPIFY_ADMIN_CLIENT_ID and SHOPIFY_ADMIN_CLIENT_SECRET (README, Going
// live), never in this repository. With them it asks Shopify for an access token (the client
// credentials grant, good for 24 hours) and keeps it while it lasts.
//
// It answers 200 when the email is on the list, 400 for an email that is not one, and 503 or 502
// when it cannot reach the list (not set up yet, or Shopify said no); the card then says it did
// not go through. A form that fills in the hidden "company" field is a bot: it is told it worked
// and nothing is added. Nothing about the visitor is written to the logs.

declare const process: { env: Record<string, string | undefined> };

const API = '2026-10';
const TAG = 'guest list';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

let token: { value: string; until: number } | null = null;

// Shopify's Admin API answers only on the store's myshopify address, never on its own domain (the
// shop subdomain the checkout moves to at launch), so this is not PUBLIC_SHOPIFY_DOMAIN.
const shop = () => 'lifesoddity.myshopify.com';
const reply = (status: number, body: Record<string, unknown> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

async function accessToken(): Promise<string> {
  if (token && Date.now() < token.until) return token.value;
  const id = process.env.SHOPIFY_ADMIN_CLIENT_ID, secret = process.env.SHOPIFY_ADMIN_CLIENT_SECRET;
  if (!id || !secret) throw new Error('not-set-up');
  const res = await fetch(`https://${shop()}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: id, client_secret: secret }),
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) throw new Error('token missing');
  // a minute's margin before Shopify's own expiry
  token = { value: data.access_token, until: Date.now() + ((data.expires_in ?? 86399) - 60) * 1000 };
  return token.value;
}

async function admin<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const res = await fetch(`https://${shop()}/admin/api/${API}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': await accessToken() },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 401) token = null;
  if (!res.ok) throw new Error(`admin ${res.status}`);
  const out = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (out.errors?.length || !out.data) throw new Error(`admin errors: ${out.errors?.map((e) => e.message).join('; ') ?? 'no data'}`);
  return out.data;
}

const subscribed = { marketingState: 'SUBSCRIBED', marketingOptInLevel: 'SINGLE_OPT_IN' };
type Errors = { field?: string[] | null; message: string }[];
const check = (what: string, errors: Errors | undefined) => {
  if (errors?.length) throw new Error(`${what}: ${errors.map((e) => e.message).join('; ')}`);
};

async function subscribe(email: string) {
  const found = await admin<{ customers: { nodes: { id: string }[] } }>(
    `query ($q: String!) { customers(first: 1, query: $q) { nodes { id } } }`,
    { q: `email:"${email.replace(/["\\]/g, '')}"` },
  );
  const id = found.customers.nodes[0]?.id;
  if (!id) {
    const made = await admin<{ customerCreate: { customer: { id: string } | null; userErrors: Errors } }>(
      `mutation ($input: CustomerInput!) { customerCreate(input: $input) { customer { id } userErrors { field message } } }`,
      { input: { email, emailMarketingConsent: subscribed, tags: [TAG] } },
    );
    check('create', made.customerCreate.userErrors);
    return;
  }
  const upd = await admin<{ customerEmailMarketingConsentUpdate: { userErrors: Errors }; tagsAdd: { userErrors: Errors } }>(
    `mutation ($input: CustomerEmailMarketingConsentUpdateInput!, $id: ID!, $tags: [String!]!) {
      customerEmailMarketingConsentUpdate(input: $input) { userErrors { field message } }
      tagsAdd(id: $id, tags: $tags) { userErrors { field message } }
    }`,
    { input: { customerId: id, emailMarketingConsent: subscribed }, id, tags: [TAG] },
  );
  check('consent', upd.customerEmailMarketingConsentUpdate.userErrors);
  check('tag', upd.tagsAdd.userErrors);
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  // only the site's own pages send here
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return reply(403, { error: 'origin' });
  let body: { email?: unknown; company?: unknown };
  try { body = await req.json(); } catch { return reply(400, { error: 'email' }); }
  if (typeof body.company === 'string' && body.company.trim()) return reply(200, { ok: true });
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !EMAIL.test(email)) return reply(400, { error: 'email' });
  try {
    await subscribe(email);
    return reply(200, { ok: true });
  } catch (e) {
    const why = (e instanceof Error ? e.message : 'unknown').replace(/\S+@\S+/g, '[email]');
    console.error(`guestlist: ${why}`);
    return reply(why === 'not-set-up' ? 503 : 502, { error: 'list' });
  }
};

export const config = { path: '/api/guestlist' };
