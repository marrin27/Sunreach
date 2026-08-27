export function createMockFeedBehaviorContract(overrides = {}) {
  return {
    onOpenDetail: jest.fn(),
    onOpenMedia: jest.fn(),
    ...overrides,
  };
}

export function createMockAppShell(overrides = {}) {
  return {
    onNavigateSection: jest.fn(),
    onLogout: jest.fn(),
    onRequestAddNews: jest.fn(),
    onOpenProfile: jest.fn(),
    ...overrides,
  };
}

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
