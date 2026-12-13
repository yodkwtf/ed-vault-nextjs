import { NextRequest, NextResponse } from 'next/server';
import { getServerSideUser } from './lib/payload-utils';

export const middleware = async (req: NextRequest) => {
  const { nextUrl, cookies } = req;
  const { user } = await getServerSideUser(cookies);

  if (user && ['/sign-in', '/sign-up'].includes(nextUrl.pathname)) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_SERVER_URL}/`);
  }

  return NextResponse.next();
};

// Only run on the auth pages this middleware actually acts on. Without this it
// runs on every route (including Render's `/` health check) and makes a
// blocking self-fetch to NEXT_PUBLIC_SERVER_URL, which deadlocks during deploy.
export const config = {
  matcher: ['/sign-in', '/sign-up'],
};
