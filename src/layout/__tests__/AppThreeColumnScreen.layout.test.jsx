import { render } from "@testing-library/react";
import fs from "fs";
import path from "path";

import { I18nProvider } from "@/i18n/I18nContext";
import AppThreeColumnScreen from "../AppThreeColumnScreen";

describe("AppThreeColumnScreen layout", () => {
  const renderWithI18n = (ui) => render(<I18nProvider>{ui}</I18nProvider>);

  test("declares a viewport-grounded min-height on .threeColumnMain", () => {
    const css = fs.readFileSync(
      path.resolve(__dirname, "../AppThreeColumnScreen.module.css"),
      "utf8"
    );
    expect(css).toMatch(/\.threeColumnMain\s*\{[^}]*min-height:\s*calc\(100vh\s*-\s*\(/);
  });

  test("renders the main inner container with the data-main-inner marker", () => {
    const { container } = renderWithI18n(
      <AppThreeColumnScreen
        sidebar={<nav />}
        main={<div>short main</div>}
        aside={<aside>aside</aside>}
      />
    );

    const main = container.querySelector("[data-main-inner]");
    expect(main).toBeTruthy();
    expect(main?.textContent).toBe("short main");
  });
});
