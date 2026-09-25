/**
 * English locale namespace for `reputation`.
 *
 * @type {Record<string, unknown>}
 */
const reputation = {
  dialog: {
    title: "News reputation",
    score: "Reputation score: {{score}} / 120",
    updatedAt: "Last verified {{updatedLabel}}",
    consequences:
      "A higher score means the algorithm currently treats this story as more reliable. The exact practical effects of a low or high score — for example, on how prominently this story is shown to other users — are not yet finalized by the product team.",
  },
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