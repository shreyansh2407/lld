// DEPENDENCY INJECTION: make one object when the app starts, then pass it in.
// The app keeps the "only one" rule, not the class.

import { TokenMachine } from "./1-lazy";

// Hidden dependency: `new HiddenReception()` looks like it needs nothing,
// but welcome() secretly uses the token machine.
export class HiddenReception {
  welcome(): string {
    return `Your token is ${TokenMachine.getInstance().next()}`;
  }
}

// Say what you need as a small interface...
export interface TokenSource {
  next(): number;
}

// ...and ask for it in the constructor. Now the need is visible,
// and a test can pass in a fake.
export class Reception {
  constructor(private readonly tokens: TokenSource) {}

  welcome(): string {
    return `Your token is ${this.tokens.next()}`;
  }
}

// A normal class: no private constructor and no getInstance().
export class TokenCounter implements TokenSource {
  private last = 0;

  next(): number {
    return ++this.last;
  }
}
