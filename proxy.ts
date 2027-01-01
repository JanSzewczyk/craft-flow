import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { getLogger } from "@logtape/logtape";
import { type NextRequest, NextResponse } from "next/server";
import { Role } from "~/features/auth/constants/roles";

const log = getLogger(["app", "proxy"]);

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/forgot-password(.*)",
  "/sso-callback(.*)",
  "/pricing(.*)",
  "/features(.*)",
  "/about-us(.*)",
  "/contact(.*)",
  "/terms(.*)",
  "/privacy(.*)",
  "/api/health(.*)",
  "/healthz",
  "/health",
  "/ping",
  "/icon(.*)",
  "/favicon(.*)",
  "/status(.*)"
]);

const isAuthFlowRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/forgot-password(.*)",
  "/sso-callback(.*)"
]);

const isStatusRoute = createRouteMatcher(["/status(.*)"]);

const isAccountIssuePage = createRouteMatcher(["/account-issue(.*)"]);

const isClientPortalRoute = createRouteMatcher(["/client(.*)"]);
const isAppRoute = createRouteMatcher(["/app(.*)"]);
const isOnboardingRoute = createRouteMatcher(["/onboarding(.*)"]);
const isOnboardingSuccessRoute = createRouteMatcher(["/onboarding/success(.*)"]);
const isEntranceRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/forgot-password(.*)"
  // /sso-callback pominięty — jest częścią OAuth flow
]);

function hasRoles(sessionClaims: CustomJwtSessionClaims | null): boolean {
  const roles = sessionClaims?.metadata?.roles;
  return Array.isArray(roles) && roles.length > 0;
}

// The guest status link carries the project's public token in the path
function loggablePath(pathname: string): string {
  return pathname.replace(/^\/status\/[^/]+/, "/status/[token]");
}

// Forwards the request ID to the handlers (withRequestContext reads it there) and echoes it to the client
function nextWithRequestId(request: NextRequest, requestId: string): NextResponse {
  const headers = new Headers(request.headers);
  headers.set("X-Request-ID", requestId);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("X-Request-ID", requestId);
  return response;
}

export const proxy = clerkMiddleware(async (auth, request) => {
  const requestId = crypto.randomUUID();
  const requestLogger = log.with({ requestId });

  // The path without the query string, which may hold personal data or a token. There is no "completed" line:
  // the proxy returns before the route runs, so it knows neither the status nor the duration.
  requestLogger.info("Incoming request", {
    method: request.method,
    path: loggablePath(request.nextUrl.pathname),
    userAgent: request.headers.get("user-agent")
  });

  // Handle /account-issue page
  if (isAccountIssuePage(request)) {
    const { userId, sessionClaims } = await auth();

    if (!userId) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    if (hasRoles(sessionClaims)) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    // User is logged in but has no roles — allow access to error page
    return nextWithRequestId(request, requestId);
  }

  // Protect non-public routes
  if (!isPublicRoute(request)) {
    await auth.protect();
  }

  // Smart redirect: authenticated users on entrance routes
  if (isEntranceRoute(request)) {
    const { userId, sessionClaims } = await auth();
    if (userId && hasRoles(sessionClaims)) {
      const roles = sessionClaims?.metadata?.roles ?? [];
      const onboardingComplete = sessionClaims?.metadata?.onboardingComplete;
      if (roles.includes(Role.CONTRACTOR)) {
        const destination = onboardingComplete ? "/app/dashboard" : "/onboarding";
        requestLogger.info("Redirecting authenticated user from entrance route", { destination, userId });
        return NextResponse.redirect(new URL(destination, request.url));
      }
      if (roles.includes(Role.CLIENT)) {
        requestLogger.info("Redirecting authenticated client from entrance route", { destination: "/client", userId });
        return NextResponse.redirect(new URL("/client", request.url));
      }
    }
  }

  // Check roles and onboarding state for authenticated users
  // Status routes are fully public — skip all role/onboarding checks for them
  if (!isAuthFlowRoute(request) && !isStatusRoute(request)) {
    const { userId, sessionClaims } = await auth();

    if (userId && !hasRoles(sessionClaims) && !isOnboardingRoute(request)) {
      requestLogger.warn("User has no roles assigned, redirecting to account issue page", { userId });
      return NextResponse.redirect(new URL("/account-issue", request.url));
    }

    if (userId && sessionClaims) {
      const roles = sessionClaims.metadata?.roles ?? [];
      const onboardingComplete = sessionClaims.metadata?.onboardingComplete;

      // Onboarding flow protection for contractors
      if (roles.includes(Role.CONTRACTOR)) {
        if (isAppRoute(request) && !onboardingComplete) {
          return NextResponse.redirect(new URL("/onboarding", request.url));
        }
        if (isOnboardingRoute(request) && !isOnboardingSuccessRoute(request) && onboardingComplete) {
          return NextResponse.redirect(new URL("/app/dashboard", request.url));
        }
      }

      // CLIENT: blokuj dostęp do tras kontraktora
      if (roles.includes(Role.CLIENT) && !roles.includes(Role.CONTRACTOR)) {
        if (isAppRoute(request) || isOnboardingRoute(request)) {
          requestLogger.warn("CLIENT user attempted to access contractor route, redirecting", { userId });
          return NextResponse.redirect(new URL("/client", request.url));
        }
      }

      // Ochrona client: blokuj nie-klientów
      if (isClientPortalRoute(request) && !roles.includes(Role.CLIENT)) {
        const destination = roles.includes(Role.CONTRACTOR)
          ? onboardingComplete
            ? "/app/dashboard"
            : "/onboarding"
          : "/";
        requestLogger.warn("Non-CLIENT user attempted to access client portal, redirecting", { userId });
        return NextResponse.redirect(new URL(destination, request.url));
      }
    }
  }

  return nextWithRequestId(request, requestId);
});

// Configure which routes to run proxy on
export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)"
  ]
};
