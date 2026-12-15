import { NextResponse } from 'next/server';
import { getSettingsServer } from '@/lib/api/server';
import {
  SITE_URL,
  getCatalogProduct,
  productDescription,
  searchCatalog,
  summarizeProduct,
  type AgentLocale,
} from '@/lib/agent-catalog';
import { logger } from '@/lib/logger';

/**
 * Safsafah MCP server: a stateless, read-only Streamable HTTP endpoint
 * (JSON responses, no sessions) for AI agents. Described by the server card at
 * /.well-known/mcp/server-card.json. Cart and checkout stay in the browser
 * (WebMCP tools), so nothing here changes state.
 */

export const dynamic = 'force-dynamic';

const MCP_SERVER_INFO = { name: 'safsafah', title: 'Safsafah Store', version: '1.0.0' };
const SUPPORTED_PROTOCOL_VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];

type JsonRpcId = string | number | null;
interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: JsonRpcId;
  method: string;
  params?: Record<string, unknown>;
}

const localeSchema = {
  type: 'string',
  enum: ['ar', 'en'],
  description: 'Language for product URLs and descriptions. Defaults to "ar".',
};

const TOOLS = [
  {
    name: 'search_products',
    title: 'Search products',
    description:
      'Search Safsafah skincare, haircare and cosmetics products (Egypt, prices in EGP) by keyword, price range or sale status.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword in English or Arabic, e.g. "sunscreen", "سيروم".' },
        minPrice: { type: 'number', minimum: 0, description: 'Minimum price in EGP.' },
        maxPrice: { type: 'number', minimum: 0, description: 'Maximum price in EGP.' },
        sale: { type: 'boolean', description: 'Only discounted products.' },
        page: { type: 'integer', minimum: 1, description: 'Page number, default 1.' },
        limit: { type: 'integer', minimum: 1, maximum: 24, description: 'Results per page, default 12.' },
        locale: localeSchema,
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_product_details',
    title: 'Get product details',
    description: 'Get price, stock, rating and description for one product by its id or slug.',
    inputSchema: {
      type: 'object',
      properties: {
        productIdOrSlug: { type: 'string', description: 'Numeric product id or its Arabic/English slug.' },
        locale: localeSchema,
      },
      required: ['productIdOrSlug'],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_store_info',
    title: 'Get store info',
    description:
      'Safsafah contact details, delivery window, cash-on-delivery availability, return window and policy page links.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const toLocale = (v: unknown): AgentLocale => (v === 'en' ? 'en' : 'ar');
const textResult = (payload: unknown, isError = false) => ({
  content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
  ...(isError ? { isError: true } : {}),
});

async function callTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case 'search_products': {
      const locale = toLocale(args.locale);
      const result = await searchCatalog({
        query: typeof args.query === 'string' ? args.query : undefined,
        minPrice: num(args.minPrice),
        maxPrice: num(args.maxPrice),
        sale: typeof args.sale === 'boolean' ? args.sale : undefined,
        page: num(args.page),
        limit: num(args.limit),
      });
      return textResult({
        total: result.total,
        page: result.page,
        limit: result.limit,
        products: result.products.map((p) => summarizeProduct(p, locale)),
      });
    }
    case 'get_product_details': {
      const locale = toLocale(args.locale);
      const key = typeof args.productIdOrSlug === 'string' || typeof args.productIdOrSlug === 'number'
        ? String(args.productIdOrSlug)
        : '';
      const product = key ? await getCatalogProduct(key) : null;
      if (!product) return textResult({ error: `Product not found: ${key}` }, true);
      return textResult({
        ...summarizeProduct(product, locale),
        description: productDescription(product, locale),
      });
    }
    case 'get_store_info': {
      const settings = await getSettingsServer();
      return textResult({
        name: 'Safsafah (صفصافة)',
        url: SITE_URL,
        country: 'Egypt',
        currency: 'EGP',
        email: settings.email,
        phone: settings.mobile ? `+${settings.mobile.replace(/\D/g, '')}` : null,
        whatsapp: settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}` : null,
        cashOnDelivery: settings.codAvailable !== false,
        deliveryWindow: { en: settings.deliveryWindowEn, ar: settings.deliveryWindowAr },
        returnWindowDays: settings.returnWindowDays ?? 14,
        policies: {
          shipping: `${SITE_URL}/en/shipping-policy`,
          refund: `${SITE_URL}/en/refund-policy`,
          privacy: `${SITE_URL}/en/privacy-policy`,
          contact: `${SITE_URL}/en/contact`,
        },
      });
    }
    default:
      return null;
  }
}

const rpcError = (id: JsonRpcId, code: number, message: string) => ({
  jsonrpc: '2.0' as const,
  id,
  error: { code, message },
});

async function handleMessage(msg: JsonRpcRequest) {
  const id = msg.id ?? null;
  const isNotification = msg.id === undefined;

  if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return rpcError(id, -32600, 'Invalid Request');
  }

  switch (msg.method) {
    case 'initialize': {
      const requested = msg.params?.protocolVersion;
      const protocolVersion =
        typeof requested === 'string' && SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
          ? requested
          : SUPPORTED_PROTOCOL_VERSIONS[0];
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion,
          capabilities: { tools: { listChanged: false } },
          serverInfo: MCP_SERVER_INFO,
          instructions:
            'Read-only catalog of Safsafah, an Egyptian skincare and cosmetics store. Prices are in EGP. ' +
            'To buy, send the shopper to the product URL; cart and checkout happen on the website.',
        },
      };
    }
    case 'ping':
      return { jsonrpc: '2.0', id, result: {} };
    case 'tools/list':
      return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    case 'tools/call': {
      const name = msg.params?.name;
      const args = (msg.params?.arguments ?? {}) as Record<string, unknown>;
      if (typeof name !== 'string') return rpcError(id, -32602, 'Missing tool name');
      try {
        const result = await callTool(name, args);
        if (!result) return rpcError(id, -32602, `Unknown tool: ${name}`);
        return { jsonrpc: '2.0', id, result };
      } catch (error) {
        logger.error('MCP tool call failed', error);
        return { jsonrpc: '2.0', id, result: textResult({ error: 'The catalog is unavailable right now.' }, true) };
      }
    }
    default:
      if (isNotification) return null; // e.g. notifications/initialized
      return rpcError(id, -32601, `Method not found: ${msg.method}`);
  }
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id',
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(rpcError(null, -32700, 'Parse error'), { status: 400, headers: CORS_HEADERS });
  }

  const messages = Array.isArray(body) ? body : [body];
  const responses = (await Promise.all(messages.map((m) => handleMessage(m as JsonRpcRequest)))).filter(
    (r): r is NonNullable<typeof r> => r !== null,
  );

  // Only notifications/responses were sent: acknowledge with 202 and no body.
  if (responses.length === 0) return new Response(null, { status: 202, headers: CORS_HEADERS });

  return NextResponse.json(Array.isArray(body) ? responses : responses[0], { headers: CORS_HEADERS });
}

// Stateless server: no server-initiated SSE stream.
export function GET() {
  return new Response('Method Not Allowed', { status: 405, headers: { ...CORS_HEADERS, Allow: 'POST, OPTIONS' } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
