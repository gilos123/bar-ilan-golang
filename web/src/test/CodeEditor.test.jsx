import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import CodeEditor, { MIN_ROWS } from "../components/CodeEditor.jsx";
import { useCodeSize } from "../hooks.js";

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

  it("is at least MIN_ROWS tall and grows with longer code", () => {
    const { container, rerender } = render(<CodeEditor value="x" onChange={() => {}} onRun={() => {}} />);
    const box = container.querySelector(".code-editor");
    expect(Number(box.dataset.rows)).toBe(MIN_ROWS);
    const long = Array.from({ length: 30 }, (_, i) => `line ${i}`).join("\n");
    rerender(<CodeEditor value={long} onChange={() => {}} onRun={() => {}} fontSize={18} />);
    expect(Number(box.dataset.rows)).toBe(31);
    expect(box.style.fontSize).toBe("18px");
  });
});

function SizeButtons() {
  const [size, up, down] = useCodeSize();
  return (
    <>
      <span data-testid="size">{String(size)}</span>
      <button onClick={up} disabled={!up}>up</button>
      <button onClick={down} disabled={!down}>down</button>
    </>
  );
}

describe("useCodeSize", () => {
  it("steps the text size, stops at the ends and remembers the choice", () => {
    localStorage.clear();
    const { unmount } = render(<SizeButtons />);
    expect(screen.getByTestId("size").textContent).toBe("null");
    fireEvent.click(screen.getByText("up"));
    expect(screen.getByTestId("size").textContent).toBe("16");
    expect(localStorage.getItem("gq-code-size")).toBe("16");
    for (let i = 0; i < 10; i++) fireEvent.click(screen.getByText("down"));
    expect(screen.getByTestId("size").textContent).toBe("12");
    expect(screen.getByText("down").disabled).toBe(true);
    unmount();
    render(<SizeButtons />);
    expect(screen.getByTestId("size").textContent).toBe("12");
  });
});
