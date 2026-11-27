import { describe, expect, it } from "vitest";

import { capitalizeFirstLetter, htmlToPlainText } from "@/utils/string";

describe("capitalizeFirstLetter", () => {
  it("uppercases the first letter and lowercases the rest", () => {
    expect(capitalizeFirstLetter("hELLO")).toBe("Hello");
    expect(capitalizeFirstLetter("already")).toBe("Already");
  });

  it("handles an empty string", () => {
    expect(capitalizeFirstLetter("")).toBe("");
  });
});

describe("htmlToPlainText", () => {
  it("returns an empty string for empty input", () => {
    expect(htmlToPlainText(undefined)).toBe("");
    expect(htmlToPlainText(null)).toBe("");
    expect(htmlToPlainText("")).toBe("");
  });

  it("converts block ends and <br> into line breaks", () => {
    expect(htmlToPlainText("<p>Hello<br>world</p>")).toBe("Hello\nworld");
    expect(htmlToPlainText("<div>One</div><div>Two</div>")).toBe("One\nTwo");
  });

  it("strips formatting tags but keeps their text", () => {
    expect(htmlToPlainText("<i>Italic</i> and <b>bold</b>")).toBe("Italic and bold");
  });

  it("decodes entities after stripping tags", () => {
    expect(htmlToPlainText("Tom &amp; Jerry")).toBe("Tom & Jerry");
    expect(htmlToPlainText("a&nbsp;b")).toBe("a b");
    expect(htmlToPlainText("&quot;quoted&quot;")).toBe("\"quoted\"");
    expect(htmlToPlainText("it&#039;s")).toBe("it's");
    expect(htmlToPlainText("it&apos;s")).toBe("it's");
  });

  it("does not turn escaped markup into real markup", () => {
    expect(htmlToPlainText("&lt;script&gt;alert(1)&lt;/script&gt;")).toBe(
      "<script>alert(1)</script>"
    );
    expect(htmlToPlainText("<script>alert(1)</script>")).toBe("alert(1)");
  });

  it("collapses excess blank lines and trims trailing spaces", () => {
    expect(htmlToPlainText("A   \nB\n\n\n\nC")).toBe("A\nB\n\nC");
  });
});
