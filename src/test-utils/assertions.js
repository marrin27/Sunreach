/**
 * Exported frontend helper for expectStringField.
 * @returns {*} Module-specific result.
 */
export function expectStringField(entity, field) {
  expect(typeof entity[field]).toBe("string");
  expect(entity[field].trim().length).toBeGreaterThan(0);
}

/**
 * Exported frontend helper for expectNumberField.
 * @returns {*} Module-specific result.
 */
export function expectNumberField(entity, field) {
  expect(typeof entity[field]).toBe("number");
  expect(Number.isFinite(entity[field])).toBe(true);
}

/**
 * Exported frontend helper for expectObjectField.
 * @returns {*} Module-specific result.
 */
export function expectObjectField(entity, field) {
  expect(entity[field]).toBeDefined();
}

/**
 * Exported frontend helper for expectArrayField.
 * @returns {*} Module-specific result.
 */
export function expectArrayField(entity, field) {
  expect(Array.isArray(entity[field])).toBe(true);
}
