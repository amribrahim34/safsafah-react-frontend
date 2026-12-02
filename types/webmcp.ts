/**
 * WebMCP (Web Model Context Protocol) TypeScript Definitions
 *
 * Supports both `navigator.modelContext` (initial origin trial / scanners)
 * and `document.modelContext` (updated W3C Web Machine Learning draft).
 */

export interface WebMcpJsonSchemaProperty {
  type: 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object';
  description?: string;
  enum?: Array<string | number | boolean>;
  items?: WebMcpJsonSchemaProperty;
  default?: unknown;
  minimum?: number;
  maximum?: number;
}

export interface WebMcpJsonSchema {
  type: 'object';
  properties: Record<string, WebMcpJsonSchemaProperty>;
  required?: string[];
  additionalProperties?: boolean;
}

export interface WebMcpToolAnnotations {
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
  idempotentHint?: boolean;
  consequentialHint?: boolean;
}

export interface WebMcpTextContent {
  type: 'text';
  text: string;
}

export interface WebMcpToolResult {
  content: WebMcpTextContent[];
  isError?: boolean;
}

export interface WebMcpAgentContext {
  requestUserInteraction?: <T>(callback: () => Promise<T> | T) => Promise<T>;
}

export interface WebMcpToolDescriptor<
  TInput extends Record<string, unknown> = Record<string, unknown>,
> {
  name: string;
  description: string;
  inputSchema: WebMcpJsonSchema;
  annotations?: WebMcpToolAnnotations;
  execute: (
    input: TInput,
    agent?: WebMcpAgentContext,
  ) => Promise<WebMcpToolResult> | WebMcpToolResult;
}

export interface WebMcpRegisterOptions {
  signal?: AbortSignal;
}

export interface ModelContext {
  registerTool: <TInput extends Record<string, unknown> = Record<string, unknown>>(
    tool: WebMcpToolDescriptor<TInput>,
    options?: WebMcpRegisterOptions,
  ) => Promise<void> | void;
  unregisterTool?: (name: string) => Promise<void> | void;
}

declare global {
  interface Navigator {
    readonly modelContext?: ModelContext;
  }

  interface Document {
    readonly modelContext?: ModelContext;
  }
}

export {};
