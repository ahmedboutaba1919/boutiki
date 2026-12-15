"use client";

import { useTranslations } from "next-intl";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function MarketingFaqSection() {
  const t = useTranslations("landing");
  const faqs = t.raw("faqs") as { q: string; a: string }[];

  return (
    <section id="faq" className="py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-extrabold tracking-tight text-[#16192C] sm:text-3xl">
          {t("faqTitle")}
        </h2>

        <Accordion
          type="single"
          collapsible
          defaultValue="faq-0"
          className="mt-8 space-y-3"
        >
          {faqs.map((item, idx) => (
            <AccordionItem key={item.q} value={`faq-${idx}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
