/**
 * English locale namespace for `opinionIntegrity`.
 *
 * @type {Record<string, unknown>}
 */
const opinionIntegrity = {
  status: {
    normal: {
      label: "",
      description: "",
    },
    "disguised-as-news": {
      label: "Misrepresented as news",
      description:
        "This opinion presents itself as neutral reporting but functions as news content, bypassing the news verification process.",
    },
  },
};

export default opinionIntegrity;