// LAZY Singleton: the object is made when someone asks for it the first time.

export class TokenMachine {
  // static = belongs to the class, so there is only one copy of this field.
  private static instance?: TokenMachine;
  private last = 0;

  // private = nobody outside this class can write `new TokenMachine()`.
  private constructor() {
    console.log("  [lazy] token machine made");
  }

  // static, because the caller has no object yet to call a method on.
  static getInstance(): TokenMachine {
    if (!TokenMachine.instance) {
      TokenMachine.instance = new TokenMachine(); // first call only
    }
    return TokenMachine.instance;
  }

  next(): number {
    return ++this.last;
  }
}
