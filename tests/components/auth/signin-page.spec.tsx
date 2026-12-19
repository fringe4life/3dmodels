/** biome-ignore-all lint/suspicious/useAwait: test */
/** biome-ignore-all lint/performance/useTopLevelRegex: test */
import "../../../tests/setup/test-globals";
import { afterEach, describe, expect, it, vi } from "bun:test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SignInPage from "../../../src/app/(auth)/signin/page";

afterEach(() => {
  cleanup();
});

/** Email/password form uses `signInAction`; GitHub uses `signInGithubAction`. Mock both so tests don't hit real auth/DB. */
vi.mock("@/features/auth/actions/sign-in", () => ({
  signInAction: vi.fn(async (_: unknown, formData: FormData) => {
    const email = formData.get("email")?.toString() ?? "";
    const password = formData.get("password")?.toString() ?? "";
    if (email === "test@example.com" && password === "StrongPass123!") {
      return {};
    }
    return {
      serverError: "Invalid email or password",
    };
  }),
}));

vi.mock("@/features/auth/actions/sign-in-github", () => ({
  signInGithubAction: vi.fn(async () => ({})),
}));

describe("SignInPage (Better Auth flow)", () => {
  it("tabs through credentials and both actions to the sign-up link", async () => {
    const user = userEvent.setup();
    render(<SignInPage />);
    const link = screen.getByRole("link", { name: "Sign up" });
    const tabTo = async (control: HTMLElement) => {
      await user.tab();
      expect(document.activeElement).toBe(control);
    };
    await tabTo(screen.getByLabelText(/email/iu));
    await tabTo(screen.getByLabelText(/password/iu));
    await tabTo(screen.getByRole("button", { name: "Sign in" }));
    await tabTo(screen.getByRole("button", { name: "Sign in with GitHub" }));
    await tabTo(link);
    expect(link.getAttribute("href")).toBe("/signup");
  });

  it("signs in with valid credentials", async () => {
    const user = userEvent.setup();
    render(<SignInPage />);

    await user.type(screen.getByLabelText(/email/iu), "test@example.com");
    await user.type(screen.getByLabelText(/password/iu), "StrongPass123!");
    await user.click(screen.getByRole("button", { name: /^sign in$/iu }));

    await waitFor(() => {
      const submit = screen.getByRole("button", {
        name: /^sign in$/iu,
      }) as HTMLButtonElement;
      expect(submit.disabled).toBe(false);
    });
    expect(screen.queryByTestId("form-error")).toBeNull();
    expect(screen.queryByTestId("field-error-email")).toBeNull();
    expect(screen.queryByTestId("field-error-password")).toBeNull();
  });

  it("shows form error for invalid credentials", async () => {
    const user = userEvent.setup();
    render(<SignInPage />);

    await user.type(screen.getByLabelText(/email/iu), "nope@example.com");
    await user.type(screen.getByLabelText(/password/iu), "WrongPass123!");
    await user.click(screen.getByRole("button", { name: /^sign in$/iu }));

    const formError = await screen.findByTestId("form-error");
    expect(formError.textContent).toMatch(/invalid email or password/iu);
    expect(screen.queryByTestId("field-error-email")).toBeNull();
    expect(screen.queryByTestId("field-error-password")).toBeNull();
  });

  it("clears auth error and signs in after correcting credentials", async () => {
    const user = userEvent.setup();
    render(<SignInPage />);

    const emailInput = screen.getByLabelText(/email/iu);
    const passwordInput = screen.getByLabelText(/password/iu);

    await user.type(emailInput, "nope@example.com");
    await user.type(passwordInput, "WrongPass123!");
    await user.click(screen.getByRole("button", { name: /^sign in$/iu }));

    expect((await screen.findByTestId("form-error")).textContent).toMatch(
      /invalid email or password/iu,
    );

    await user.clear(emailInput);
    await user.clear(passwordInput);
    await user.type(emailInput, "test@example.com");
    await user.type(passwordInput, "StrongPass123!");
    await user.click(screen.getByRole("button", { name: /^sign in$/iu }));

    await waitFor(() => {
      expect(screen.queryByTestId("form-error")).toBeNull();
    });
    expect(screen.queryByTestId("field-error-email")).toBeNull();
    expect(screen.queryByTestId("field-error-password")).toBeNull();
  });
});
