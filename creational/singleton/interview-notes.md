# Singleton: interview notes

New to Singleton? Read the [full explanation](README.md) first.

## 30-second answer

"Singleton allows only one object of a class, like one token machine in a clinic. I make the constructor private, keep the object in a static field, and return it from `getInstance`. It suits things like a connection pool. The downside is hidden dependencies and harder testing, so in real apps I create one object at startup and pass it in."

## Questions and answers

**1. Why is the constructor private?**
So nobody outside the class can call `new`. TypeScript checks this only at compile time, so it can be bypassed while the program runs.

**2. Why are the field and `getInstance` static?**
A static field belongs to the class, so there is only one copy. `getInstance` is static because you need to call it before you have any object.

**3. Lazy or eager?**
Eager makes the object when the class loads. It is simple and shows errors early. Lazy makes it on the first call. It saves work if the object is never used, but the first call is slower.

**4. Isn't it just a global variable?**
It is close, because both can be reached from anywhere. The difference is that Singleton also controls how many objects are made. It still has the main problem of globals: shared state.

**5. Why do some people call it an anti-pattern?**
It hides dependencies, lets tests affect each other, and ties classes to one exact class.

**6. How do you test code that uses it?**
Pass the object in through the constructor, so the test can give a fake one. A `reset()` method also works, but it is easy to forget and risky in the real app.

**7. Is it thread-safe?**
In Java, two threads can both see an empty instance and make two objects. This is a race condition. Fixes are eager creation, a lock, or an `enum`. Normal JavaScript code runs on one thread, so the simple version is safe. Each worker thread gets its own copy.

**8. What if the setup is async?**
`await` opens a gap between the check and the save. Save the promise, not the result, and clear it if the setup fails so the next call can try again.

**9. I run 3 servers. How many objects are there?**
Three, one per running program. For something truly shared, use a database or Redis.

**10. Singleton or a class with only static methods?**
A Singleton is a real object, so it can implement an interface and be passed around. For helpers with no data, plain functions are enough.

**11. Singleton or dependency injection?**
With Singleton, the **class** makes sure there is one object. With injection, the **app** makes one and passes it around. Injection is easier to test, but the class no longer forces the rule.

## Quick revision

- **Three parts:** private constructor, static field, static `getInstance()`.
- **Good for:** connection pool, settings, logger.
- **Bad for:** cart, user, anything each person needs their own copy of.
- **Biggest problem:** hidden dependencies, which make testing hard.
- **Better in most apps:** create once, pass it in.
