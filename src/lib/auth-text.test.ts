import { describe, expect, it } from "vitest";
import { authErrorText, authText, safeRedirect } from "./auth-text";

const t = (key: string) => `t:${key}`;

describe("authErrorText", () => {
  it("translates a known error in both languages", () => {
    for (const lang of ["sv", "en"]) {
      expect(authErrorText({ code: "invalid_credentials" }, lang, t)).toBe(
        authText(lang, "auth.error.invalid_credentials"),
      );
    }
    expect(authText("sv", "auth.signup.existing")).not.toBe(authText("en", "auth.signup.existing"));
  });
  it("never shows an unknown provider message", () => {
    for (const e of [new Error("Database error saving new user"), null, "boom"]) {
      expect(authErrorText(e, "sv", t)).toBe("t:error_generic");
    }
  });
});

describe("safeRedirect", () => {
  it("keeps a path in this app, with search and hash", () => {
    expect(safeRedirect("/exam/1?x=1#y")).toBe("/exam/1?x=1#y");
  });
  it("falls back to the dashboard for anything else", () => {
    for (const target of [
      undefined,
      "",
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "/\t/evil.example",
      "/x/..//evil.example",
      "javascript:alert(1)",
      "/auth?redirect=/auth",
      "/",
    ]) {
      expect(safeRedirect(target), String(target)).toBe("/dashboard");
    }
  });
});
