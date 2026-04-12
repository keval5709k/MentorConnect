import { NextResponse, NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const protectedPaths: string[] = ['/dashboard', '/discover', '/sessions', '/admin', '/video'];
const adminPaths: string[] = ['/admin'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  const token = request.cookies.get('token')?.value;
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'mentorconnect_secret');
    const { payload } = await jwtVerify(token, secret);

    const isAdmin = adminPaths.some((p) => pathname.startsWith(p));
    if (isAdmin && payload.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
  } catch {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('token');
    return response;
  }
}

export const config = {
  matcher: ['/dashboard/:path*', '/discover/:path*', '/sessions/:path*', '/admin/:path*', '/video/:path*'],
};
