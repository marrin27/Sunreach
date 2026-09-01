/**
 * English locale namespace for `reputation`.
 *
 * @type {Record<string, unknown>}
 */
const reputation = {
  status: {
    verified: {
      label: "Verified",
      description:
        "This news story has been verified by the algorithm and is supported by consistent evidence.",
    },
    pending: {
      label: "Pending verification",
      description:
        "This news story is currently being verified by the algorithm. Its reliability is pending confirmation.",
    },
    disputed: {
      label: "Disputed",
      description:
        "This news story lacks solid proof or the available evidence is of low quality.",
    },
    false: {
      label: "False",
      description:
        "This news story has been debunked by the algorithm after detecting misleading data or fallacies.",
    },
    unavailable: {
      label: "Unavailable",
      description:
        "Failed to load the verification result for this news story. Please try again later.",
    },
    "disguised-as-opinion": {
      label: "Misrepresented as opinion",
      description:
        "This story presents itself as objective reporting but functions as opinion content, borrowing news-level credibility without disclosing its subjective framing.",
    },
    developing: {
      label: "Developing",
      description:
        "This story describes something that has not happened yet. The available evidence is strong, but it cannot be fully verified until the reported event actually occurs.",
    },
  },
};

export default reputation;