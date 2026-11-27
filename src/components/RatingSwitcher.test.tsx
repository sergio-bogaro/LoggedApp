import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import RatingSwitcher from "@/components/RatingSwitcher";
import { renderWithProviders } from "@/test/render";

describe("RatingSwitcher", () => {
  it("switches the rating mode and persists it", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { store } = renderWithProviders(<RatingSwitcher />);

    await user.click(screen.getByLabelText("rating_mode"));
    await user.click(await screen.findByRole("option", { name: "rating_numeric" }));

    expect(store.getState().ui.ratingMode).toBe("numeric");
    expect(localStorage.getItem("ratingMode")).toBe("numeric");
  });
});
