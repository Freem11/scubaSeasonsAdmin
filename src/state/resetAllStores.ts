const resetFunctions = new Set<() => void>();

/** Each store calls this one time, when its module loads. */
export const registerReset = (reset: () => void): void => {
  resetFunctions.add(reset);
};

/** Puts each registered store back to its first state. The session store calls this when the session ends. */
export const resetAllStores = (): void => {
  resetFunctions.forEach((reset) => reset());
};
