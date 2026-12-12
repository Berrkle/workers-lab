export async function cleanup(ctx) {
  if (ctx.db?.sweepExpired) {
    return ctx.db.sweepExpired(Math.floor(Date.now() / 1000));
  }
  return { swept: 0 };
}
