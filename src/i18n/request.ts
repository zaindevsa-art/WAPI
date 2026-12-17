import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { resolveLocale, LOCALE_COOKIE } from "./config";

// Locale comes from the user's choice (cookie); no locale prefix in URLs
export default getRequestConfig(async () => {
  const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = resolveLocale(fromCookie);
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
