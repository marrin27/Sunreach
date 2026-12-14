import { render } from "@testing-library/react";
import { I18nProvider } from "@/i18n/I18nContext";
import PeopleResultsList from "../PeopleResultsList";

describe("PeopleResultsList", () => {
  it("renders a search result's avatar URL", () => {
    const { container } = render(
      <I18nProvider>
        <PeopleResultsList
          people={[
            {
              id: "user-1",
              name: "Hubcoin",
              handle: "hubcoin",
              avatarUrl: "https://example.test/hubcoin.jpg",
              bio: "",
            },
          ]}
        />
      </I18nProvider>
    );

    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "https://example.test/hubcoin.jpg"
    );
  });
});
