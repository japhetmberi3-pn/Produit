import type { Metadata } from "next";
import { Suspense } from "react";
import { Spinner } from "@/components/proUi";
import { SellerShell } from "../SellerShell";
import { Accounting } from "./Accounting";

export const metadata: Metadata = { title: "Comptabilité · ShopX", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <SellerShell>
      <Suspense fallback={<Spinner />}>
        <Accounting />
      </Suspense>
    </SellerShell>
  );
}
