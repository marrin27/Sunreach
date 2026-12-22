/**
 * Exported frontend helper for createMockPostBehaviorContract.
 * @returns {*} Module-specific result.
 */
export function createMockPostBehaviorContract(overrides = {}) {
  return {
    onOpenDetail: jest.fn(),
    onOpenMedia: jest.fn(),
    ...overrides,
  };
}

/**
 * Exported frontend helper for createMockAppShell.
 * @returns {*} Module-specific result.
 */
export function createMockAppShell(overrides = {}) {
  return {
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddPost: jest.fn(),
    onOpenProfile: jest.fn(),
    ...overrides,
  };
}

/**
 * Exported frontend helper for createMockSearchContext.
 * @returns {*} Module-specific result.
 */
export function createMockSearchContext(overrides = {}) {
  return {
    searchValue: "",
    submittedQuery: "",
    activeTab: "top",
    onSearchValueChange: jest.fn(),
    onSubmitSearch: jest.fn(),
    onTabChange: jest.fn(),
    onBack: jest.fn(),
    ...overrides,
  };
}
