import type { Metadata } from "next";
import { Suspense } from "react";
import { Spinner } from "@/components/proUi";
import { SellerShell } from "../SellerShell";
import { ShopLocation } from "./ShopLocation";

export const metadata: Metadata = { title: "Position sur la carte · ShopX", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <SellerShell>
      <Suspense fallback={<Spinner />}>
        <ShopLocation />
      </Suspense>
    </SellerShell>
  );
}
