declare module 'react/jsx-runtime' {
  export namespace JSX {
    interface Element {
      readonly type: unknown;
    }
    interface IntrinsicElements {
      [name: string]: Record<string, unknown>;
    }
  }
  export const jsx: unknown;
  export const jsxs: unknown;
  export const Fragment: unknown;
}
