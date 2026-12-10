"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ContactForm } from "@/components/shared/contact-form";
import { contactPrefill } from "@/lib/utils/contact-schema";
import type { SearchParams } from "@/lib/utils/filters";

type Prefill = ReturnType<typeof contactPrefill>;

function QueryPrefill({
  siteUrl,
  update,
}: {
  siteUrl: string;
  update: (value: Prefill) => void;
}) {
  const params = useSearchParams();
  useEffect(() => {
    const values: SearchParams = {};
    for (const key of ["reason", "article"]) {
      const entries = params.getAll(key);
      values[key] = entries.length > 1 ? entries : entries[0];
    }
    update(contactPrefill(values, siteUrl));
  }, [params, siteUrl, update]);
  return null;
}

// Only the URL observer needs hydration. The generic form and contact page
// remain prerendered; query values never enter the shared HTML cache.
export function ContactQueryForm({
  apiUrl,
  siteUrl,
  email,
}: {
  apiUrl: string;
  siteUrl: string;
  email: string;
}) {
  const [prefill, setPrefill] = useState<Prefill>({
    reason: "general",
    articleUrl: "",
  });
  return (
    <>
      <Suspense fallback={null}>
        <QueryPrefill siteUrl={siteUrl} update={setPrefill} />
      </Suspense>
      <ContactForm
        key={JSON.stringify(prefill)}
        apiUrl={apiUrl}
        initialReason={prefill.reason}
        articleUrl={prefill.articleUrl}
        email={email}
      />
    </>
  );
}
