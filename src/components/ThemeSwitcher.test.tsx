import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import ThemeSwitcher from "@/components/ThemeSwitcher";
import { renderWithProviders } from "@/test/render";

describe("ThemeSwitcher", () => {
  it("changes the theme, persists it and updates the document classes", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { store } = renderWithProviders(<ThemeSwitcher />);

    await user.click(screen.getByLabelText("theme"));
    await user.click(await screen.findByRole("option", { name: "dark" }));

    expect(store.getState().ui.theme).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("switches to a palette theme", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { store } = renderWithProviders(<ThemeSwitcher />);

    await user.click(screen.getByLabelText("theme"));
    await user.click(await screen.findByRole("option", { name: "green-light" }));

    expect(store.getState().ui.theme).toBe("green-light");
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(document.documentElement.classList.contains("green")).toBe(true);
  });
});
