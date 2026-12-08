import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Markdown, parseBlocks } from "../markdown.jsx";

const LESSON = [
  "A slice is a list.",
  "",
  "- `len(s)` gives its length.",
  "- **append** adds to it.",
  "",
  "```go",
  "nums := []int{1, 2}",
  "```",
  "",
  "1. First step",
  "2. Second step",
].join("\n");

describe("lesson Markdown", () => {
  it("splits text into lines, lists and code blocks", () => {
    expect(parseBlocks(LESSON)).toEqual([
      { type: "p", text: "A slice is a list." },
      { type: "ul", items: ["`len(s)` gives its length.", "**append** adds to it."] },
      { type: "code", lang: "go", code: "nums := []int{1, 2}" },
      { type: "ol", items: ["First step", "Second step"] },
    ]);
  });

  it("keeps each line of a paragraph on its own row", () => {
    expect(parseBlocks("one\ntwo")).toEqual([
      { type: "p", text: "one" },
      { type: "p", text: "two" },
    ]);
  });

  it("starts a new list after a blank line", () => {
    expect(parseBlocks("- a\n\n- b").filter((b) => b.type === "ul")).toHaveLength(2);
  });

  it("shows inline code, bold text, numbered steps and coloured Go", () => {
    const { container } = render(<Markdown text={LESSON} />);
    expect(container.querySelector("li code").textContent).toBe("len(s)");
    expect(container.querySelector("strong").textContent).toBe("append");
    expect(container.querySelectorAll("ol.md-steps li")).toHaveLength(2);
    const pre = container.querySelector("pre.md-code");
    expect(pre.textContent).toBe("nums := []int{1, 2}");
    expect(pre.querySelector(".tk-type").textContent).toBe("int");
  });

  it("leaves code in other languages uncoloured", () => {
    const { container } = render(<Markdown text={"```sql\nSELECT 1\n```"} />);
    expect(container.querySelector("pre").dataset.lang).toBe("sql");
    expect(container.querySelector("pre span")).toBeNull();
  });
});
