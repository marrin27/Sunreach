const mockEnv = { BASE_URL: "/" };

module.exports = {
  get mock() {
    return mockEnv;
  },
  get env() {
    return mockEnv;
  },
};
