import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { localeDirection } from "@/i18n/config";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { getBranding } from "@/lib/settings";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBranding().catch(() => null);
  const appName = brand?.appName ?? "CRM for WhatsApp";
  return {
    title: { default: appName, template: `%s · ${appName}` },
    description: "WhatsApp CRM: team inbox, contacts, campaigns, chatbots and AI.",
    // White-label favicon from Admin › Settings (falls back to /favicon.ico)
    ...(brand?.faviconUrl ? { icons: { icon: brand.faviconUrl } } : {}),
  };
}

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [locale, brand] = await Promise.all([getLocale(), getBranding().catch(() => null)]);
  // Branding color from Admin > Settings (validated hex, so safe to inline)
  const color = brand && HEX_COLOR.test(brand.primaryColor) ? brand.primaryColor : null;
  return (
    <html lang={locale} dir={localeDirection(locale)} className="h-full antialiased" suppressHydrationWarning>
      <head>
        {color && <style>{`:root{--primary:${color};--ring:${color};--sidebar-primary:${color}}`}</style>}
      </head>
      <body className="min-h-full">
        <NextIntlClientProvider>
          <DirectionProvider direction={localeDirection(locale)}>
            <TooltipProvider>{children}</TooltipProvider>
            <Toaster richColors position="top-center" dir={localeDirection(locale)} />
          </DirectionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
