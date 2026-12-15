import type { Metadata } from "next";
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingFooter } from "@/components/marketing/footer";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Politique de Confidentialité — ${siteConfig.name}`,
  description: `Politique de confidentialité et protection des données personnelles sur la plateforme SaaS ${siteConfig.name}.`,
};

export default async function PrivacyPage() {
  const locale = await getLocale();
  const isAr = locale === "ar";

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FC] pb-20 md:pb-0">
      <MarketingNavbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
        <div className="chic-card rounded-[28px] p-6 sm:p-10">
          <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
            {isAr ? "حماية البيانات" : "Protection des données"}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0B0E1D] sm:text-3xl">
            {isAr ? "سياسة الخصوصية" : "Politique de Confidentialité"}
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            {isAr
              ? "آخر تحديث: نوفمبر 2026 — الجمهورية التونسية"
              : "Dernière mise à jour : Novembre 2026 — Tunisie"}
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600">
            <section>
              <h2 className="text-base font-extrabold text-[#0B0E1D]">
                {isAr
                  ? "1. عزل وحماية حسابات البائعين"
                  : "1. Isolation et confidentialité des comptes vendeurs"}
              </h2>
              <p className="mt-1.5">
                {isAr
                  ? `تضمن منصة ${siteConfig.name} عزلاً تاماً (Row-Level Security) لبيانات كل متجر. لا يمكن لأي بائع الاطلاع على منتجات أو طلبات أو زبائن بائع آخر.`
                  : `${siteConfig.name} applique une isolation stricte des données par boutique (Row-Level Security PostgreSQL). Chaque vendeur accède exclusivement à ses propres produits, statistiques et commandes.`}
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-[#0B0E1D]">
                {isAr ? "2. البيانات المجمعة" : "2. Données collectées"}
              </h2>
              <p className="mt-1.5">
                {isAr
                  ? "نقوم فقط بجمع البيانات الضرورية لتشغيل المتجر وتوصيل الطلبات: البريد الإلكتروني والاسم للبائع، والاسم ورقم الهاتف التونسي والعنوان والولاية للزبون عند إتمام الطلب."
                  : "Nous collectons uniquement les données strictement nécessaires au fonctionnement du service : nom et adresse email pour la création du compte vendeur ; nom complet, numéro de téléphone tunisien (+216), gouvernorat et adresse de livraison lors du passage d'une commande par un client final."}
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-[#0B0E1D]">
                {isAr
                  ? "3. ملفات تعريف الارتباط (Cookies)"
                  : "3. Cookies & Sécurité"}
              </h2>
              <p className="mt-1.5">
                {isAr
                  ? "تستخدم المنصة ملفات تعريف ارتباط تقنية فقط لحفظ جلسة الدخول الآمنة واختيار اللغة (العربية / الفرنسية)."
                  : "La plateforme utilise uniquement des cookies techniques essentiels (session d'authentification sécurisée HttpOnly et préférence de langue Français / Arabe). Aucune donnée n'est revendue à des tiers."}
              </p>
            </section>

            <section>
              <h2 className="text-base font-extrabold text-[#0B0E1D]">
                {isAr ? "4. حقوق المستخدمين" : "4. Vos droits"}
              </h2>
              <p className="mt-1.5">
                {isAr
                  ? `يمكنكم في أي وقت تعديل أو طلب حذف بياناتكم عبر إعدادات الحساب أو بمراسلتنا على ${siteConfig.contact.email}.`
                  : `Vous pouvez à tout moment modifier vos informations depuis votre tableau de bord ou demander la suppression complète de votre compte en écrivant à ${siteConfig.contact.email}.`}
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
