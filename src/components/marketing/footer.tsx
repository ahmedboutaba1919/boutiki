import Link from "next/link";
import { useTranslations } from "next-intl";
import { MessageCircle, Mail, Heart, Sparkles, ArrowRight } from "lucide-react";
import { BoutikiLogo } from "@/components/shared/logo";
import { siteConfig } from "@/config/site";

export function MarketingFooter() {
  const tCommon = useTranslations("common");
  const tLanding = useTranslations("landing");

  return (
    <footer className="bg-[#0B0E1D] text-white">
      {/* Luxury Pre-Footer CTA Strip */}
      <div className="border-b border-white/8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-4 py-10 text-center sm:flex-row sm:px-6 sm:py-12 sm:text-start">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3.5 py-1 text-[11px] font-extrabold text-amber-300 ring-1 ring-white/12">
              <Sparkles className="h-3.5 w-3.5" />
              {tLanding("preFooterBadge")}
            </span>
            <h3 className="mt-2.5 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              {tLanding("preFooterTitle")}
            </h3>
          </div>
          <div className="flex w-full max-w-xs items-center gap-2.5 sm:w-auto sm:max-w-none">
            <Link
              href="/register"
              className="boutiki-pro-gradient inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-6 text-xs font-extrabold text-white transition-transform hover:-translate-y-0.5 sm:flex-none sm:text-sm"
            >
              <span>{tCommon("register")}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-white/6 px-5 text-xs font-bold text-white hover:bg-white/12 sm:text-sm"
            >
              {tCommon("login")}
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <BoutikiLogo variant="light" size="md" />
          <p className="text-sm text-white/70 leading-relaxed">
            {tLanding("footerTagline")}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white/90">
            {tLanding("usefulLinks")}
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                {tCommon("home")}
              </Link>
            </li>
            <li>
              <Link
                href="/pricing"
                className="hover:text-white transition-colors"
              >
                {tCommon("pricing")}
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="hover:text-white transition-colors">
                {tCommon("faq")}
              </Link>
            </li>
            <li>
              <Link
                href="/register"
                className="hover:text-white transition-colors"
              >
                {tCommon("register")}
              </Link>
            </li>
            <li>
              <Link
                href="/terms"
                className="hover:text-white transition-colors"
              >
                CGU / الشروط
              </Link>
            </li>
            <li>
              <Link
                href="/privacy"
                className="hover:text-white transition-colors"
              >
                Confidentialité / الخصوصية
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white/90">
            {tLanding("support")}
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li>
              <a
                href={`https://wa.me/${siteConfig.contact.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                WhatsApp
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4 text-[#8B75FF]" />
                {siteConfig.contact.email}
              </a>
            </li>
          </ul>
        </div>

        <div className="flex flex-col justify-between">
          <div className="inline-flex items-center gap-1.5 text-sm text-white/80">
            <span>{tCommon("createdWith")}</span>
            <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            <span className="font-bold text-white">{siteConfig.name}</span>
          </div>
          <p className="mt-4 text-xs text-white/50">
            © {new Date().getFullYear()} {siteConfig.name} — Tunisie.
          </p>
        </div>
      </div>
    </footer>
  );
}
