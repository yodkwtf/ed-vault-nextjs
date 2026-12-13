import { User } from '../payload-types';
import { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies';
import { NextRequest } from 'next/server';

/**
 * Base URL for internal API calls. On the Node server (server components) we
 * call the API over loopback to avoid a round-trip through the public URL,
 * which hangs on hosts like Render (undici HeadersTimeoutError) and fails every
 * server render. The Edge runtime (middleware) and the browser cannot reach
 * loopback, so they use the public URL.
 */
const getApiBaseUrl = () => {
  if (typeof window === 'undefined' && process.env.NEXT_RUNTIME !== 'edge') {
    return `http://127.0.0.1:${process.env.PORT || 3000}`;
  }
  return process.env.NEXT_PUBLIC_SERVER_URL;
};

export const getServerSideUser = async (
  cookies: NextRequest['cookies'] | ReadonlyRequestCookies
) => {
  const token = cookies.get('payload-token')?.value;

  const meRes = await fetch(`${getApiBaseUrl()}/api/users/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!meRes.ok) {
    return { user: null };
  }

  const { user } = (await meRes.json()) as { user: User | null };

  return { user };
};
