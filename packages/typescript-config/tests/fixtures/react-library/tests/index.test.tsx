import { Greeting } from '../src/index.js';

describe('Greeting', () => {
  it('renders', () => {
    expect(<Greeting name="Ada" />).toBeDefined();
  });
});
