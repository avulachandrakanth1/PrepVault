/**
 * Runs on Cloudflare for every /api/* request and forwards it to the gateway on Render.
 * The browser only ever talks to one site, so login cookies stay first-party.
 */
interface Env {
  GATEWAY_URL: string;
  PROXY_SECRET: string;
}

interface Context {
  request: Request;
  env: Env;
}

const WAKE_TIMEOUT_MS = 8_000;
const DEFAULT_TIMEOUT_MS = 60_000;

export async function onRequest({ request, env }: Context): Promise<Response> {
  const { pathname, search } = new URL(request.url);

  const headers = new Headers(request.headers);
  // Overwrite these, so a visitor can never supply their own.
  headers.set('x-proxy-secret', env.PROXY_SECRET);
  headers.set('x-client-ip', request.headers.get('cf-connecting-ip') ?? 'unknown');

  // The wake call may give up early, because reaching Render is enough to start the gateway.
  const timeout = pathname === '/api/system/wake' ? WAKE_TIMEOUT_MS : DEFAULT_TIMEOUT_MS;

  try {
    const response = await fetch(new URL(pathname + search, env.GATEWAY_URL), {
      method: request.method,
      headers,
      body: request.body,
      redirect: 'manual',
      signal: AbortSignal.timeout(timeout),
    });
    return isRenderLoadingPage(response) ? serverStarting() : response;
  } catch {
    return serverStarting();
  }
}

/** While a service wakes, Render may answer with its own HTML page. Our API never sends HTML. */
function isRenderLoadingPage(response: Response): boolean {
  return response.headers.get('content-type')?.includes('text/html') ?? false;
}

function serverStarting(): Response {
  return Response.json(
    { error: { code: 'SERVER_STARTING', message: 'The server is starting.' } },
    { status: 503, headers: { 'retry-after': '5', 'cache-control': 'no-store' } },
  );
}
