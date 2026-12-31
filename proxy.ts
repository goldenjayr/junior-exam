import { NextResponse, type NextRequest } from "next/server";

const OLD_HOSTS = ["junior-exam.goldenjayr.workers.dev", "junior-exam-one.vercel.app"];

// The site lives at code.dongje.app. Not a next.config redirect: vinext drops the
// query on redirects to another domain, and exam links carry their questions there.
// ponytail: 307 so browsers don't cache it; make it 308 once the domain has settled.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!OLD_HOSTS.includes(request.headers.get("host") ?? "")) return NextResponse.next();
  const url = new URL("https://code.dongje.app");
  url.pathname = pathname;
  url.search = search;
  return NextResponse.redirect(url);
}

// /api stays put: a page already open on the old address would lose its exam
// submission to a cross-origin redirect. Files (anything with a dot) stay too, so
// the Python and SQL runners keep loading there.
export const config = { matcher: "/((?!api/|_next/|.*\\.).*)" };
