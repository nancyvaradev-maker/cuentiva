export function localLoginAllowed() {
  return process.env.NODE_ENV !== "production";
}
