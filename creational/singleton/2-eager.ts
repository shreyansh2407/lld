// EAGER Singleton: the object is made as soon as this file is loaded,
// even if nobody ever asks for it.

export class EagerTokenMachine {
  private static readonly instance = new EagerTokenMachine(); // made right here
  private last = 0;

  private constructor() {
    console.log("  [eager] token machine made");
  }

  static getInstance(): EagerTokenMachine {
    return EagerTokenMachine.instance; // no `if` needed
  }

  next(): number {
    return ++this.last;
  }
}
