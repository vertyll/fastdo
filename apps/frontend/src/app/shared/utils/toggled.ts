/** A set with the one value added, or taken away when it is there; the set given stays as it is. */
export function toggled<T>(chosen: ReadonlySet<T>, value: T): ReadonlySet<T> {
  const next = new Set(chosen);
  if (!next.delete(value)) {
    next.add(value);
  }
  return next;
}
