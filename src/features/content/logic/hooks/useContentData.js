"use client";

import { useResource } from "@/shared/hooks/useResource";
import { getSection, listSections } from "../api/contentGateway";
import { normalizeContentSectionKey } from "../model/contentSectionKey";

export function useSection(sectionKey, initialData = null) {
  const normalizedSectionKey = normalizeContentSectionKey(sectionKey);

  return useResource(async () => {
    if (!normalizedSectionKey) return null;

    try {
      return await getSection(normalizedSectionKey);
    } catch (error) {
      if (error?.code === "PAGE_SECTION_NOT_FOUND" || error?.status === 404) return null;
      throw error;
    }
  }, [normalizedSectionKey], initialData, normalizedSectionKey ? `section:${normalizedSectionKey}` : "");
}

export function useSections(params, initialData = null) {
  const paramsKey = JSON.stringify(params || {});
  return useResource(() => listSections(params), [paramsKey], initialData, `sections:${paramsKey}`);
}
