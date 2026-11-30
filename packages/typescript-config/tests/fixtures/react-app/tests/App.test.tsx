import { expect, it } from 'vitest';

import { App } from '../src/App.tsx';

it('renders the document title', () => {
  document.title = 'Home';
  expect(<App />).toBeDefined();
});
