/**
 * Cloudflare Worker behind the static files.
 *
 * Files that exist (the build output, /robots.txt, /llms.txt, the icons) are
 * served by Cloudflare without running this. It runs for the home page and for
 * any path that matches no file, and does two things:
 *
 *  - Page requests from scripted clients and declared AI crawlers get the
 *    licence notice as plain text. The notice lives in ../middleware.ts, which
 *    Vercel also runs, so the two hosts cannot drift apart while both are live.
 *  - Every other page request gets the app, which shows the page or its own
 *    404. A missing file stays a real 404.
 *
 * public/_headers adds the security headers to everything served from the
 * files, including the responses passed through here.
 */
import licenceNotice from '../middleware';

interface Env {
    ASSETS: { fetch(request: Request): Promise<Response> };
}

/* A path ending in an extension names a file, not a page. */
const IS_FILE = /\.[a-zA-Z0-9]+$/;

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);

        // Reaching here with a file path means the file does not exist. The
        // 404 must not be stored: public/_headers marks everything under
        // /assets as cacheable for a year, and that would include this answer.
        if (IS_FILE.test(url.pathname)) {
            const missing = await env.ASSETS.fetch(request);
            const headers = new Headers(missing.headers);
            headers.set('cache-control', 'no-store');
            return new Response(missing.body, { status: missing.status, headers });
        }

        const notice = licenceNotice(request);
        if (notice) return notice;

        return env.ASSETS.fetch(new Request(new URL('/', url), request));
    },
};
