export function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  try {
    // JSON.stringify will throw an error if error contains circular references
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}
