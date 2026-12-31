import { evaluate } from '@mdx-js/mdx';
import * as runtime from 'react/jsx-runtime';
import remarkGfm from 'remark-gfm';
import type { MdxComponent } from './types/content';

let last: { text: string; Body: MdxComponent } | undefined;

/** Compiles an unsaved page body the way the build does. Half-typed MDX keeps the last good version. */
export async function compileBody(text: string): Promise<MdxComponent | undefined> {
  if (last?.text !== text) {
    try {
      const { default: Body } = await evaluate(text, { ...runtime, remarkPlugins: [remarkGfm] });
      last = { text, Body: Body as unknown as MdxComponent };
    } catch {
      return last?.Body;
    }
  }
  return last?.Body;
}
