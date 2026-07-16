"use client";

import { useCustomerResource } from "@/features/customer/data/useCustomerResource";
import { getSection, listSections } from "../api/contentApi";

export function useSection(sectionKey, initialData = null) {
  return useCustomerResource(async () => {
    try {
      return await getSection(sectionKey);
    } catch (error) {
      if (error?.code === "PAGE_SECTION_NOT_FOUND" || error?.status === 404) return null;
      throw error;
    }
  }, [sectionKey], initialData, sectionKey ? `section:${sectionKey}` : "");
}

export function useSections(params, initialData = null) {
  const paramsKey = JSON.stringify(params || {});
  return useCustomerResource(() => listSections(params), [paramsKey], initialData, `sections:${paramsKey}`);
}
