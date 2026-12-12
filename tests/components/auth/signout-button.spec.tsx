/** biome-ignore-all lint/performance/useTopLevelRegex: test */
import "../../../tests/setup/test-globals";
import { afterEach, describe, expect, it, vi } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { AuthButtons } from "../../../src/components/navbar/auth-buttons";

type SignOut = NonNullable<ComponentProps<typeof AuthButtons>["signOut"]>;

/**
 * Injected, never `vi.mock`ed: Bun's `vi.mock`/`mock.module` replaces a module
 * for the whole test process, so a stub registered here would shadow
 * `signOutAction` in every later file and make a unit spec pass alone and fail
 * in the suite (#343). The accept is the seam: the component takes the action
 * as a prop, which is the only shape lint can enforce.
 */
const signOutMock = vi.fn(async () => ({}));

const signOut = signOutMock as unknown as SignOut;

afterEach(() => {
  cleanup();
  signOutMock.mockClear();
});

const renderAuthButtons = () => {
  render(
    <AuthButtons signOut={signOut} transitionName="navbar-sign-out-desktop">
      <span>User avatar</span>
    </AuthButtons>,
  );
};

describe("AuthButtons sign out", () => {
  it("calls the action when the sign-out control is submitted", async () => {
    const user = userEvent.setup();
    renderAuthButtons();

    await user.click(screen.getByRole("button", { name: /sign out/iu }));
    expect(signOutMock).toHaveBeenCalledTimes(1);
  });

  it("surfaces the action's serverError to the user", async () => {
    signOutMock.mockResolvedValueOnce({
      serverError: "Sign out failed",
    });

    const user = userEvent.setup();
    renderAuthButtons();

    await user.click(screen.getByRole("button", { name: /sign out/iu }));

    const formError = await screen.findByTestId("form-error");
    expect(formError.textContent).toMatch(/sign out failed/iu);
  });

  it("keeps the control named Sign out", () => {
    renderAuthButtons();

    expect(screen.getByRole("button", { name: /sign out/iu })).toBeTruthy();
  });

  it("uses a form submit control", () => {
    renderAuthButtons();

    const button = screen.getByRole("button", { name: /sign out/iu });
    expect(button.getAttribute("type")).toBe("submit");
  });
});
