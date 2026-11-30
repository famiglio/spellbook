import type { JSX } from 'react/jsx-runtime';

export function Greeting(props: { readonly name: string }): JSX.Element {
  return <p>Hello, {props.name}</p>;
}
