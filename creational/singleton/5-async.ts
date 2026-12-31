// ASYNC Singleton: for setup that needs `await`, such as a database connection.

export interface Connection {
  id: number;
}

export type Connect = () => Promise<Connection>;

// WRONG: `await` pauses between the check and the save.
// A second caller can enter that gap and connect again.
export class BrokenDb {
  private static instance?: Connection;

  static async getInstance(connect: Connect): Promise<Connection> {
    if (!BrokenDb.instance) {
      BrokenDb.instance = await connect(); // others can run during this pause
    }
    return BrokenDb.instance;
  }
}

// RIGHT: save the promise at once. There is no gap,
// so every caller waits for the same connection.
export class Db {
  private static pending?: Promise<Connection>;

  static getInstance(connect: Connect): Promise<Connection> {
    if (!Db.pending) {
      Db.pending = connect().catch((error) => {
        Db.pending = undefined; // it failed, so let the next call try again
        throw error;
      });
    }
    return Db.pending;
  }
}
