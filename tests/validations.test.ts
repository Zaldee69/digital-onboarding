import { describe, expect, it } from "vitest";
import { clearFieldError, numbersOnly, textCharsOnly, validateEmail, validateFileSize, validateFileType, validateURL } from "@/lib/validations";

describe("validations", () => {
  it("filters text chars only", () => {
    expect(textCharsOnly("Valid123!@# Test")).toBe("Valid123 Test");
  });

  it("filters numbers only", () => {
    expect(numbersOnly("0812-345-678x")).toBe("0812345678");
  });

  it("validates email addresses", () => {
    expect(validateEmail("info@company.com")).toBe(true);
    expect(validateEmail("invalid-email")).toBe(false);
  });

  it("validates URLs correctly", () => {
    expect(validateURL("https://example.com")).toBe(true);
    expect(validateURL("example.com")).toBe(true);
    expect(validateURL("ftp://example.com")).toBe(false);
    expect(validateURL("not-url")).toBe(false);
  });

  it("validates file types correctly", () => {
    const file = new File(["content"], "test.pdf", { type: "application/pdf" });
    expect(validateFileType(file, ["pdf"])).toBe(true);
    expect(validateFileType(file, ["jpg", "png"])).toBe(false);
  });

  it("validates file size correctly", () => {
    const file = new File([new Uint8Array(2 * 1024 * 1024 + 1)], "test.txt", { type: "text/plain" });
    expect(validateFileSize(file, 1)).toBe(false);
    expect(validateFileSize(file, 3)).toBe(true);
  });

  it("can clear field errors", () => {
    const errors = { foo: "bar", baz: "qux" };
    expect(clearFieldError(errors, "foo")).toEqual({ baz: "qux" });
  });
});
