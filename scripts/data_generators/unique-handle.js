export function createUniqueHandleGenerator(makeHandle) {
  const usedHandles = new Set();

  return () => {
    const base = makeHandle();
    let handle = base;
    let suffix = 2;
    while (usedHandles.has(handle.toLowerCase())) {
      handle = `${base}${suffix}`;
      suffix += 1;
    }
    usedHandles.add(handle.toLowerCase());
    return handle;
  };
}
