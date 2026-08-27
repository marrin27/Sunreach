export function expectStringField(entity, field, path) {
  expect(typeof entity[field]).toBe("string");
  expect(entity[field].trim().length).toBeGreaterThan(0);
}

export function expectNumberField(entity, field, path) {
  expect(typeof entity[field]).toBe("number");
  expect(Number.isFinite(entity[field])).toBe(true);
}

export function expectObjectField(entity, field, path) {
  expect(entity[field]).toBeDefined();
}

export function expectArrayField(entity, field, path) {
  expect(Array.isArray(entity[field])).toBe(true);
}
