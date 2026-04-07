(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push(["chunks/[root-of-the-server]__0bi8s7e._.js",
"[externals]/node:buffer [external] (node:buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:buffer", () => require("node:buffer"));

module.exports = mod;
}),
"[externals]/node:async_hooks [external] (node:async_hooks, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:async_hooks", () => require("node:async_hooks"));

module.exports = mod;
}),
"[project]/Documents/PROYECTO/app_noticias/middleware.js [middleware-edge] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "middleware",
    ()=>middleware
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$PROYECTO$2f$app_noticias$2f$node_modules$2f$next$2f$dist$2f$esm$2f$api$2f$server$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/Documents/PROYECTO/app_noticias/node_modules/next/dist/esm/api/server.js [middleware-edge] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$PROYECTO$2f$app_noticias$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/PROYECTO/app_noticias/node_modules/next/dist/esm/server/web/spec-extension/response.js [middleware-edge] (ecmascript)");
;
const AUTH_TOKEN_COOKIE_KEY = "app_token";
const AUTH_FROM_QUERY_KEY = "from";
const PUBLIC_PATHS = new Set([
    "/login"
]);
function isStaticPath(pathname = "") {
    return pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname === "/favicon.ico" || /\.[a-zA-Z0-9]+$/.test(pathname);
}
function resolveSafeInternalPath(candidate, fallback = "/home") {
    if (typeof candidate !== "string") return fallback;
    const trimmed = candidate.trim();
    if (!trimmed.startsWith("/")) return fallback;
    if (trimmed.startsWith("//")) return fallback;
    if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) return fallback;
    return trimmed;
}
function middleware(request) {
    const { pathname, search } = request.nextUrl;
    if (isStaticPath(pathname)) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$PROYECTO$2f$app_noticias$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
    }
    const hasAuthCookie = Boolean(request.cookies.get(AUTH_TOKEN_COOKIE_KEY)?.value);
    const isPublicPath = PUBLIC_PATHS.has(pathname);
    if (!hasAuthCookie && !isPublicPath) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set(AUTH_FROM_QUERY_KEY, `${pathname}${search}`);
        return __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$PROYECTO$2f$app_noticias$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(loginUrl);
    }
    if (hasAuthCookie && pathname === "/login") {
        const fromParam = request.nextUrl.searchParams.get(AUTH_FROM_QUERY_KEY);
        const targetPath = resolveSafeInternalPath(fromParam, "/home");
        const targetUrl = new URL(targetPath, request.url);
        return __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$PROYECTO$2f$app_noticias$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].redirect(targetUrl);
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$PROYECTO$2f$app_noticias$2f$node_modules$2f$next$2f$dist$2f$esm$2f$server$2f$web$2f$spec$2d$extension$2f$response$2e$js__$5b$middleware$2d$edge$5d$__$28$ecmascript$29$__["NextResponse"].next();
}
}),
]);

//# sourceMappingURL=%5Broot-of-the-server%5D__0bi8s7e._.js.map