import { readFileSync } from 'node:fs';
import ts from 'typescript';

/**
 * Imports a dependency-free .ts module in plain Node by transpiling it first.
 * Works on any Node version, whether or not it ships TypeScript support.
 */
export async function loadTs(relativeUrl, base) {
  const source = readFileSync(new URL(relativeUrl, base), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}
