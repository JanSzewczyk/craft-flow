import "server-only";

import { cookies } from "next/headers";
import { TOAST_COOKIE_MAX_AGE, TOAST_COOKIE_NAME } from "~/lib/toast/constants";
import type { ToastMessage, ToastType } from "~/lib/toast/types";

export async function setToastCookie(message: string, type: ToastType = "success", duration?: number): Promise<void> {
  const cookieStore = await cookies();

  const payload: ToastMessage = { message, type, ...(duration !== undefined && { duration }) };

  cookieStore.set(TOAST_COOKIE_NAME, JSON.stringify(payload), {
    httpOnly: false, // must be readable by client JS
    maxAge: TOAST_COOKIE_MAX_AGE,
    path: "/",
    sameSite: "lax"
  });
}
