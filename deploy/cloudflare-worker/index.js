// Cloudflare Worker: forwards only the npubcash paths of the public domain
// (zappi.space) to the Fly app and leaves every other path untouched.
//
// The server builds NIP-98 URLs, LNURL callbacks and WebSocket challenges from the
// public host, so the original host is passed as X-Forwarded-Host (the server only
// honours it when it is on ALLOWED_HOSTNAMES).
export default {
  async fetch(request, env) {
    const publicUrl = new URL(request.url);
    const origin = new URL(env.ORIGIN);

    const target = new URL(request.url);
    target.protocol = origin.protocol;
    target.hostname = origin.hostname;
    target.port = origin.port;

    const upstream = new Request(target, request);
    upstream.headers.set("x-forwarded-host", publicUrl.host);
    upstream.headers.set("x-forwarded-proto", "https");

    // Pass redirects through untouched; WebSocket upgrades keep their headers.
    return fetch(upstream, { redirect: "manual" });
  },
};
