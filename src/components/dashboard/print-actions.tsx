"use client";

import { Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PrintActions({ orderId }: { orderId: string }) {
  return (
    <div className="no-print mb-6 flex items-center justify-between gap-3">
      <Button variant="outline" asChild>
        <Link href={`/dashboard/orders/${orderId}`}>
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          Retour à la commande
        </Link>
      </Button>
      <Button onClick={() => window.print()}>
        <Printer className="h-4 w-4" />
        Imprimer / Enregistrer en PDF
      </Button>
    </div>
  );
}
