declare namespace JSX {
  interface Element {
    readonly type: unknown;
  }
  interface IntrinsicElements {
    [name: string]: Record<string, unknown>;
  }
}
