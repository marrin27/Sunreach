export function expectStringField(entity, field) {
  expect(typeof entity[field]).toBe("string");
  expect(entity[field].trim().length).toBeGreaterThan(0);
}

export function expectNumberField(entity, field) {
  expect(typeof entity[field]).toBe("number");
  expect(Number.isFinite(entity[field])).toBe(true);
}

export function expectObjectField(entity, field) {
  expect(entity[field]).toBeDefined();
}

export function expectArrayField(entity, field) {
  expect(Array.isArray(entity[field])).toBe(true);
}
