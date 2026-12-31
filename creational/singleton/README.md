# Singleton

**Singleton makes sure a class has only one object, and gives everyone one way to get it.**

## Real-life example

A clinic has **one token machine**. The first patient gets token 1 and the next gets token 2. If reception and the pharmacy each had their own machine, two patients could both hold token 1, and nobody would know who goes first.

So the clinic needs two things:

- Only **one** machine exists.
- **Everyone** uses that same machine.

## The problem in code

```ts
class TokenMachine {
  private last = 0;
  next() { return ++this.last; }
}

const reception = new TokenMachine();
const pharmacy = new TokenMachine();

reception.next(); // 1
pharmacy.next();  // 1 again, a duplicate token!
```

Every `new` makes a separate object with its own `last`. Here a second object is a **bug**, so the class itself should stop it.

## The solution, step by step

1. **Stop others from using `new`.** Make the constructor `private`.
2. **Keep the one object somewhere.** Use a `static` field. A normal field is copied into every object, but a static field belongs to the class, so there is only one copy.
3. **Give everyone one way to get it.** Add `getInstance()`. It is `static` because the caller has no object yet to call a method on.

```ts
class TokenMachine {
  private static instance?: TokenMachine;
  private last = 0;

  private constructor() {}

  static getInstance(): TokenMachine {
    if (!TokenMachine.instance) {
      TokenMachine.instance = new TokenMachine(); // first call only
    }
    return TokenMachine.instance;
  }

  next(): number { return ++this.last; }
}

const reception = TokenMachine.getInstance();
const pharmacy = TokenMachine.getInstance();

reception.next();       // 1
pharmacy.next();        // 2
reception === pharmacy; // true, the same object
```

**What happens when it runs?** On the first call `instance` is empty, so the object is made and saved. On every later call the saved object comes back. `reception` and `pharmacy` are two names for one object, like two contacts in your phone with the same number.

## Ways to have one object

### 1. Lazy: made on the first ask

Like a shop that makes tea when the first customer asks. This is the code above. See [1-lazy.ts](1-lazy.ts).

- 👍 The app starts faster, and nothing is made unless it is needed.
- 👎 The first user waits.
- 👎 If making it fails, you find out late, when a user is already waiting.

### 2. Eager: made when the file loads

Like a shop that makes tea before it opens. See [2-eager.ts](2-eager.ts).

```ts
private static readonly instance = new EagerTokenMachine();
```

- 👍 Simpler code, and the first user does not wait.
- 👍 If making it fails, you find out when the app starts.
- 👎 The work is wasted if nobody uses it.

**To spot them:** if `new` is on the static field's line, it is eager. If `new` is inside an `if` in `getInstance()`, it is lazy.

### 3. Module: export a ready object

The shortest way in TypeScript. A file normally runs once, so every import gets the same object. See [3-module.ts](3-module.ts).

```ts
export const config = new ClinicConfig();
```

- 👍 Very little code.
- 👎 Every file that imports it is tied to it, so using a fake in tests takes extra work.

### 4. Dependency injection: make one, then pass it in

Make the object once when the app starts, and give it to each class that needs it. See [4-dependency-injection.ts](4-dependency-injection.ts).

```ts
const counter = new TokenCounter(); // the only one
const desk1 = new Reception(counter);
const desk2 = new Reception(counter);
```

- 👍 You can see what each class needs, and tests can pass in a fake.
- 👎 More setup, and nothing stops a teammate from writing `new` again.

### Which one to choose?

- **Small and always needed**, such as settings: eager or module.
- **Heavy and rarely used**, such as a report maker: lazy.
- **Most real apps:** dependency injection.
- **An interviewer says "write a Singleton":** lazy.

## Trade-offs of Singleton

**What you gain**

- One shared state, so there are no duplicate tokens.
- Costly things, such as a database connection pool, are set up only once.
- One known place to get the object.

**What you pay**

- **Hidden dependencies.** A class can call `getInstance()` deep inside a method, so its constructor does not show what it needs. It is like a toy whose box forgets to say "needs 2 batteries".
- **Harder tests.** You can't easily pass in a fake. Data also stays from one test to the next, like an exam whiteboard that nobody wiped.
- **Tight coupling.** Classes depend on one exact class and not on an interface. This goes against the D in SOLID.
- **Shared data that any code can change**, which makes bugs hard to trace.

Dependency injection fixes the first three. You still have one object, but classes ask for it openly.

## Watch out for `await`

Normal JavaScript code runs on one thread, so the lazy version is safe. But `await` pauses your code and lets other code run:

```ts
if (!instance) {
  instance = await connect(); // a second caller can enter during this pause
}
```

Two callers can both find it empty, and you get two connections. It is like two flatmates who both see there is no milk and both go to buy some.

**The fix is to save the promise, not the result.** That is the note on the fridge: "milk is coming". See [5-async.ts](5-async.ts).

## When to use it

- **Use it** when a second object would cause a bug or waste something costly: a connection pool, app settings, a logger.
- **Skip it** when each person needs their own object, such as a cart or a user.
- **Skip it** when you only want easy access from everywhere. Pass the object in instead.

One more limit: a Singleton is one object **per running program**. Three servers have three token machines. If a number must be unique across all of them, keep the count in a shared database.

## Files

- [1-lazy.ts](1-lazy.ts), [2-eager.ts](2-eager.ts), [3-module.ts](3-module.ts), [4-dependency-injection.ts](4-dependency-injection.ts), [5-async.ts](5-async.ts): the code
- [demo.ts](demo.ts): runs all of them. Use `npm run singleton` from the main folder.
- [singleton.test.ts](singleton.test.ts): the tests. Use `npm test`.
- [interview-notes.md](interview-notes.md): questions and answers
