import { createUniqueHandleGenerator } from "../unique-handle.js";

describe("unique handle generator", () => {
  test("suffixes repeated handles case-insensitively", () => {
    const candidates = ["Reader", "reader", "Reader"];
    const makeHandle = jest.fn(() => candidates.shift());
    const makeUniqueHandle = createUniqueHandleGenerator(makeHandle);

    expect([makeUniqueHandle(), makeUniqueHandle(), makeUniqueHandle()]).toEqual([
      "Reader",
      "reader2",
      "Reader3",
    ]);
  });
});
