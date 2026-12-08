import { useState } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import Modal from "../components/Modal.jsx";

function Page() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      {open && (
        <Modal labelledBy="t" onClose={() => setOpen(false)}>
          <h2 id="t">Hello</h2>
          <button autoFocus>First</button>
          <button>Last</button>
        </Modal>
      )}
    </>
  );
}

describe("Modal", () => {
  it("keeps Tab inside, closes on Escape and gives the focus back", () => {
    render(<Page />);
    const opener = screen.getByText("Open");
    opener.focus();
    fireEvent.click(opener);
    expect(screen.getByRole("dialog", { name: "Hello" })).toBeTruthy();
    expect(document.activeElement.textContent).toBe("First");

    screen.getByText("Last").focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement.textContent).toBe("First");
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement.textContent).toBe("Last");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });
});
