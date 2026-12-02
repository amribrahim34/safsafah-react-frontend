'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, type Locale } from '@/lib/locale-navigation';
import { createStorefrontWebMcpTools, registerWebMcpTools } from '@/lib/webmcp';

/**
 * WebMcpInitializer
 *
 * Registers Safsafah's storefront WebMCP tools (`search_products`,
 * `get_product_details`, `get_catalog_filters`, `get_cart`, `add_to_cart`,
 * `navigate_to_page`) on page load whenever `navigator.modelContext` or
 * `document.modelContext` is exposed by the browser.
 */
const WebMcpInitializer = () => {
  const router = useRouter();
  const locale = useLocale();

  const routerRef = useRef(router);
  const localeRef = useRef<Locale>(locale);

  useEffect(() => {
    routerRef.current = router;
  }, [router]);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    const tools = createStorefrontWebMcpTools({
      navigate: (localizedPath) => routerRef.current.push(localizedPath),
      getActiveLocale: () => localeRef.current,
    });

    return registerWebMcpTools(tools);
  }, []);

  return null;
};

export default WebMcpInitializer;
