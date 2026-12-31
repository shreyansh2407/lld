// Run with: npm run singleton

import { TokenMachine } from "./1-lazy";
import { EagerTokenMachine } from "./2-eager";
import { config } from "./3-module";
import { Reception, TokenCounter } from "./4-dependency-injection";
import { BrokenDb, Db, type Connection } from "./5-async";

console.log(`${config.clinicName} opens`);

console.log("\n1. Lazy: made on the first ask");
const reception = TokenMachine.getInstance();
const pharmacy = TokenMachine.getInstance();
console.log("  reception gives token", reception.next());
console.log("  pharmacy gives token", pharmacy.next());
console.log("  same object?", reception === pharmacy);

console.log("\n2. Eager: it was made before the clinic opened (see the first line)");
console.log("  same object?", EagerTokenMachine.getInstance() === EagerTokenMachine.getInstance());

console.log("\n3. Module: import the ready object");
console.log("  currency is", config.currency);

console.log("\n4. Dependency injection: one counter, passed to both desks");
const counter = new TokenCounter();
console.log("  desk 1:", new Reception(counter).welcome());
console.log("  desk 2:", new Reception(counter).welcome());

console.log("\n5. Async: two callers ask at the same moment");
let connections = 0;
const connect = async (): Promise<Connection> => {
  const id = ++connections;
  await new Promise((resolve) => setTimeout(resolve, 10));
  return { id };
};

await Promise.all([BrokenDb.getInstance(connect), BrokenDb.getInstance(connect)]);
console.log("  saving the result: connections made =", connections);

connections = 0;
await Promise.all([Db.getInstance(connect), Db.getInstance(connect)]);
console.log("  saving the promise: connections made =", connections);
