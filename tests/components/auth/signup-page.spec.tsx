/** biome-ignore-all lint/suspicious/useAwait: test */
/** biome-ignore-all lint/performance/useTopLevelRegex: test */
import "../../../tests/setup/test-globals";
import { afterEach, describe, expect, it, vi } from "bun:test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignUpPage from "../../../src/app/(auth)/signup/page";
import { signUpAction as signUpActionImport } from "../../../src/features/auth/actions/sign-up";

afterEach(() => {
  cleanup();
});

/** Email/password form uses `signUpAction`; mock so tests don't hit real auth/DB. */
vi.mock("@/features/auth/actions/sign-up", () => ({
  signUpAction: vi.fn(
    async (): Promise<unknown> => ({
      serverError: "Unable to create account",
    }),
  ),
}));
const signUpAction = signUpActionImport as unknown as ReturnType<
  typeof vi.fn<() => Promise<unknown>>
>;

describe("SignUpPage", () => {
  it("renders name, email, and password fields without GitHub OAuth", () => {
    render(<SignUpPage />);

    expect(screen.getByLabelText(/^name$/iu)).toBeTruthy();
    expect(screen.getByLabelText(/email/iu)).toBeTruthy();
    expect(screen.getByLabelText(/password/iu)).toBeTruthy();
    expect(screen.getByRole("button", { name: /^sign up$/iu })).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Sign in" }).getAttribute("href"),
    ).toBe("/signin");
    expect(
      screen.queryByRole("button", { name: /sign in with github/iu }),
    ).toBeNull();
  });

  it("disables fields while pending and links validation feedback to its input", async () => {
    const pending = Promise.withResolvers<unknown>();
    signUpAction.mockReturnValueOnce(pending.promise);
    const user = userEvent.setup();
    render(<SignUpPage />);
    const name = screen.getByLabelText(/^name$/iu);
    const email = screen.getByLabelText(/email/iu);
    const submit = screen.getByRole("button", { name: "Sign up" });
    await user.tab();
    expect(document.activeElement).toBe(name);
    await user.keyboard("Ada");
    await user.tab();
    expect(document.activeElement).toBe(email);
    await user.keyboard("ada@example.com");
    await user.type(screen.getByLabelText(/password/iu), "short");
    await user.click(submit);
    await waitFor(() => expect(submit.getAttribute("aria-busy")).toBe("true"));
    expect(submit.hasAttribute("disabled")).toBe(true);
    expect(email.closest("fieldset")?.disabled).toBe(true);
    pending.resolve({
      validationErrors: { fieldErrors: { password: ["Too short"] } },
    });
    const error = await screen.findByRole("alert");
    const password = screen.getByLabelText(/password/iu);
    expect(error.textContent).toBe("Too short");
    expect(password.getAttribute("aria-describedby")).toBe(error.id);
    expect(password.getAttribute("aria-invalid")).toBe("true");
    expect(email.hasAttribute("aria-describedby")).toBe(false);
    expect(submit.hasAttribute("disabled")).toBe(false);
  });

  it("shows form error when sign-up fails", async () => {
    const user = userEvent.setup();
    render(<SignUpPage />);

    await user.type(screen.getByLabelText(/^name$/iu), "Ada Lovelace");
    await user.type(screen.getByLabelText(/email/iu), "ada@example.com");
    await user.type(screen.getByLabelText(/password/iu), "StrongPass123!");
    await user.click(screen.getByRole("button", { name: /^sign up$/iu }));

    const formError = await screen.findByTestId("form-error");
    expect(formError.textContent).toMatch(/unable to create account/iu);
  });
});
