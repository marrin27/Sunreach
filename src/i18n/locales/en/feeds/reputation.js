/**
 * English locale namespace for `reputation`.
 *
 * @type {Record<string, unknown>}
 */
const reputation = {
  status: {
    veraz: {
      label: "Verified",
      description:
        "This news has been confirmed by the verification algorithm and has consistent evidence.",
    },
    "no-verificada": {
      label: "Unverified",
      description:
        "This news has not yet been verified by the algorithm. Its reliability is pending review.",
    },
    dudosa: {
      label: "Questionable",
      description:
        "This news lacks solid evidence or the available evidence is low quality.",
    },
    falsa: {
      label: "False",
      description:
        "This news has been debunked by the algorithm after detecting misleading data or fallacies.",
    },
  },
};

export default reputation;
