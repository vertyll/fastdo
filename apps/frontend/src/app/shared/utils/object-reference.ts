/** Another object, named by its id alone: the API points at one with an object, so it can say more of it later. */
export interface ObjectReference {
  id: string;
}

/** Points at the object with an id; nothing chosen, `null` or an empty value of a select, points at none. */
export function referenceTo(id: string | null): ObjectReference | null {
  return id ? { id } : null;
}

export function referencesTo(ids: readonly string[]): ObjectReference[] {
  return ids.map(id => ({ id }));
}
