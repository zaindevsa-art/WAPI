"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { isLocale, LOCALES, localeCookie, resolveLocale } from "@/i18n/config";
import { NativeSelect } from "@/components/native-select";

export function LanguageSwitcher() {
  const locale = resolveLocale(useLocale());
  const t = useTranslations("language");

  return (
    <label className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground">
      <Globe aria-hidden="true" className="size-4 shrink-0" />
      <NativeSelect
        size="sm"
        aria-label={t("label")}
        className="min-w-0 bg-background text-foreground"
        value={locale}
        onChange={(event) => {
          const next = event.currentTarget.value;
          if (!isLocale(next) || next === locale) return;
          document.cookie = localeCookie(next, window.location.protocol === "https:");
          // Reload the same URL so the server renders the correct html lang/dir and messages.
          window.location.reload();
        }}
      >
        {LOCALES.map((code) => (
          <option key={code} value={code} lang={code}>{t(code)}</option>
        ))}
      </NativeSelect>
    </label>
  );
}
