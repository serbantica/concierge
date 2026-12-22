// Runs the first item alone, so it writes the prompt cache the others read, then a few at a time.
export async function pool(items, size, work) {
  const out = new Array(items.length);
  if (items.length) out[0] = await work(items[0]);
  let next = 1;
  await Promise.all(Array.from({ length: size }, async () => {
    while (next < items.length) { const i = next++; out[i] = await work(items[i]); }
  }));
  return out;
}
