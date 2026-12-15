import type { Metadata } from "next";
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Conditions Générales d'Utilisation — ${siteConfig.name}`,
  description: `Conditions générales d'utilisation de la plateforme SaaS ${siteConfig.name} pour les vendeurs et acheteurs en Tunisie.`,
};

export default async function TermsPage() {
  const locale = await getLocale();
  const isAr = locale === "ar";

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FC] pb-20 md:pb-0">
      <MarketingNavbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
        <div className="chic-card rounded-[28px] p-6 sm:p-10">
          <span className="inline-block rounded-full bg-[#F2EEFF] px-3 py-1 text-xs font-extrabold text-[#5B3CF5]">
            {siteConfig.name} SaaS
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0B0E1D] sm:text-3xl">
            {isAr
              ? "الشروط العامة للاستخدام (CGU)"
              : "Conditions Générales d'Utilisation (CGU)"}
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            {isAr
              ? "آخر تحديث: نوفمبر 2026 — الجمهورية التونسية"
              : "Dernière mise à jour : Novembre 2026 — Tunisie"}
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600">
            <section>
              <h2 className="text-base font-extrabold text-[#0B0E1D]">
                {isAr ? "1. موضوع المنصة" : "1. Objet de la plateforme"}
              </h2>
              <p className="mt-1.5">
                {isAr
                  ? `توفر منصة ${siteConfig.name} خدمة سحابية (SaaS) تمكّن التجار والبائعين في تونس من إنشاء متجر إلكتروني مصغر واستقبال الطلبات بالدفع عند الاستلام (COD) عبر واتساب ولوحة التحكم.`
                  : `${siteConfig.name} est une plateforme logicielle en ligne (SaaS) permettant aux vendeurs et commerçants en Tunisie de créer une mini-boutique en ligne et de gérer leurs commandes avec paiement à la livraison (COD) et notification WhatsApp.`}
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-[#0B0E1D]">
                {isAr
                  ? "2. الفترة التجريبية والاشتراك الاحترافي (Pro)"
                  : "2. Essai gratuit et Abonnement Pro"}
              </h2>
              <p className="mt-1.5">
                {isAr
                  ? `يستفيد كل بائع جديد من فترة تجريبية مجانية مدتها ${siteConfig.plans.free.trialDays} يوماً (بحد أقصى ${siteConfig.plans.free.maxProducts} منتجات). للاستمرار بمنتجات غير محدودة وميزات متقدمة (أكواد خصم، تصدير CSV، إحصائيات)، يمكن للبائع تفعيل باقة برو بسعر ${siteConfig.plans.pro.price} د.ت شهرياً عبر التحويل البنكي أو D17 أو نقداً.`
                  : `Chaque nouveau compte vendeur bénéficie d'un essai gratuit de ${siteConfig.plans.free.trialDays} jours (limité à ${siteConfig.plans.free.maxProducts} produits actifs). Pour débloquer les produits illimités, les codes promo, l'export CSV et la suppression du badge ${siteConfig.name}, le vendeur peut souscrire à l'abonnement Pro à ${siteConfig.plans.pro.price} DT/mois (règlement par virement bancaire RIB, D17 ou espèces).`}
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-[#0B0E1D]">
                {isAr ? "3. مسؤولية البائع" : "3. Responsabilité du Vendeur"}
              </h2>
              <p className="mt-1.5">
                {isAr
                  ? `يعد كل بائع مسؤولاً بالكامل عن صحة المنتجات المعروضة في متجره، الأسعار بالدينار التونسي، جودة السلع، شروط التوصيل وخدمة ما بعد البيع تجاه زبائنه. تعمل ${siteConfig.name} كمزود تقني للمتجر ولا تتدخل في عملية البيع أو التحصيل النقدي.`
                  : `Chaque vendeur est seul responsable de l'exactitude de ses produits, de ses prix en Dinars Tunisiens (DT), de la conformité de ses articles à la législation tunisienne, de l'expédition et de l'encaissement à la livraison auprès de ses clients. ${siteConfig.name} agit exclusivement en tant qu'hébergeur et fournisseur technique de l'outil e-commerce.`}
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-[#0B0E1D]">
                {isAr ? "4. الدعم والتواصل" : "4. Support & Contact"}
              </h2>
              <p className="mt-1.5">
                {isAr
                  ? `لأي استفسار تقني أو تجاري، يمكنكم التواصل معنا عبر البريد الإلكتروني ${siteConfig.contact.email} أو عبر واتساب.`
                  : `Pour toute assistance technique ou demande commerciale, contactez notre équipe à l'adresse ${siteConfig.contact.email} ou directement sur notre support WhatsApp.`}
              </p>
            </section>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <Link
              href="/"
              className="text-xs font-extrabold text-[#5B3CF5] hover:underline"
            >
              ← {isAr ? "العودة إلى الصفحة الرئيسية" : "Retour à l'accueil"}
            </Link>
          </div>
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
