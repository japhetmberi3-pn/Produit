import type { Metadata } from "next";
import { Suspense } from "react";
import { Spinner } from "@/components/proUi";
import { SellerShell } from "../SellerShell";
import { CashRegister } from "./CashRegister";

export const metadata: Metadata = { title: "Caisse · ShopX", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <SellerShell>
      <Suspense fallback={<Spinner />}>
        <CashRegister />
      </Suspense>
    </SellerShell>
  );
}
