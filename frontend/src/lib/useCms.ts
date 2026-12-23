"use client";
import { useEffect, useState } from "react";
import { company, loanProducts } from "../site/shared";
import { api } from "./api";

export function useCms() {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    api.cms().then((data) => {
      Object.assign(company, data.company);
      for (const item of data.loanProducts ?? []) {
        const current = loanProducts.find((p: any) => p.slug === item.slug);
        if (current) Object.assign(current, item);
      }
      // Re-mount only when the CMS changed something, to avoid a visible jump.
      if (data.company || data.loanProducts) setVersion((v) => v + 1);
    }).catch(() => undefined);
  }, []);
  return version;
}
