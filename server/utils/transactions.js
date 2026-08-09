const mongoose = require("mongoose");

let warnedNoReplicaSet = false;

/**
 * Runs `work(session)` inside a real multi-document Mongo transaction so
 * that a sell/buy/trade's several writes (stock updates, new inventory
 * rows, the transaction record) either all succeed or all roll back —
 * e.g. if creating the Transaction document fails after stock was already
 * decremented, the stock change is undone instead of leaving inventory in
 * a half-updated state.
 *
 * Multi-document transactions require MongoDB to be running as a replica
 * set (Atlas clusters have this by default). A plain local `mongod`
 * doesn't support them — rather than break local development, this falls
 * back to running `work(null)` without a session, which reproduces the
 * previous (pre-transaction) behavior exactly.
 */
async function runWithTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    const noReplicaSet =
      /Transaction numbers/i.test(err.message) ||
      /replica set/i.test(err.message) ||
      err.code === 20; // IllegalOperation, raised on standalone servers

    if (noReplicaSet) {
      if (!warnedNoReplicaSet) {
        console.warn(
          "[db] MongoDB is not running as a replica set, so multi-document transactions " +
            "aren't available. Falling back to sequential writes (same behavior as before). " +
            "Use MongoDB Atlas or a local replica set to get full transaction rollback."
        );
        warnedNoReplicaSet = true;
      }
      return work(null);
    }
    throw err;
  } finally {
    session.endSession();
  }
}

module.exports = { runWithTransaction };
