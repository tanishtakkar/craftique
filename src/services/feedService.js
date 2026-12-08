export async function fetchBulletins(category = "all", options = {}) {
  const { signal, mode = "live" } = options;

  if (signal?.aborted) {
    const abortErr = new Error("Request aborted");
    abortErr.name = "AbortError";
    throw abortErr;
  }

  if (mode === "error") {
    await new Promise((resolve) => setTimeout(resolve, 250));
    throw new Error("Unable to reach industry bulletin service. Please retry.");
  }

  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 150);
    if (signal) {
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          const abortErr = new Error("Request aborted");
          abortErr.name = "AbortError";
          reject(abortErr);
        },
        { once: true }
      );
    }
  });

  return [];
}
