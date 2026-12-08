import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import CodeEditor from "../components/CodeEditor.jsx";

// The editor is controlled, so give it a parent that keeps the text.
function Harness({ start, onRun = () => {} }) {
  const [code, setCode] = useState(start);
  return <CodeEditor value={code} onChange={setCode} onRun={onRun} errorLine={2} />;
}

// Lets the editor's requestAnimationFrame callbacks (cursor moves) run.
const frame = () => act(() => new Promise((r) => requestAnimationFrame(r)));

describe("CodeEditor", () => {
  it("auto-indents after {, and undo and redo take it back and forth", async () => {
    render(<Harness start="func main() {" />);
    const ta = screen.getByLabelText("Go code editor");
    ta.setSelectionRange(13, 13);
    fireEvent.keyDown(ta, { key: "Enter" });
    await frame();
    expect(ta.value).toBe("func main() {\n\t");

    fireEvent.keyDown(ta, { key: "z", ctrlKey: true });
    await frame();
    expect(ta.value).toBe("func main() {");

    fireEvent.keyDown(ta, { key: "y", ctrlKey: true });
    await frame();
    expect(ta.value).toBe("func main() {\n\t");
  });

  it("runs the code with Ctrl+Enter", () => {
    const onRun = vi.fn();
    render(<Harness start="x" onRun={onRun} />);
    fireEvent.keyDown(screen.getByLabelText("Go code editor"), { key: "Enter", ctrlKey: true });
    expect(onRun).toHaveBeenCalledOnce();
  });

  it("numbers the lines and marks the error line", () => {
    const { container } = render(<Harness start={"a\nb\nc"} />);
    const lines = container.querySelectorAll(".gutter-line");
    expect(lines).toHaveLength(3);
    expect(lines[1].className).toContain("err");
  });
});
