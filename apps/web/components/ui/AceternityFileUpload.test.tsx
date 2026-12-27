/** @vitest-environment jsdom */

import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";

import AceternityFileUpload from "./AceternityFileUpload";

// jsdom has no DataTransfer; the component uses one to put the file back on
// the input.
beforeAll(() => {
  vi.stubGlobal("DataTransfer", class {
    private list: File[] = [];
    items = { add: (file: File) => this.list.push(file) };
    get files() {
      return Object.assign([...this.list], { item: (i: number) => this.list[i] });
    }
  });
  Object.defineProperty(HTMLInputElement.prototype, "files", { configurable: true, writable: true, value: null });
});

afterEach(cleanup);

describe("AceternityFileUpload", () => {
  test("says what it takes", () => {
    render(<AceternityFileUpload name="file" accept="application/pdf,.docx" maxSizeMb={20}/>);
    expect(
      screen.getByRole("button", { name: "Choose a lease file: PDF or Word, up to 20 MB" }),
    ).toBeTruthy();
    // The button is the only stop for the keyboard.
    expect(document.querySelector(".acet-file-upload")?.hasAttribute("tabindex")).toBe(false);
  });

  // It used to add a second card with the name again and the raw MIME type,
  // which ran out of the panel.
  test("shows a chosen file in the same place, once, with its size", () => {
    const onFilesChangeAction = vi.fn();
    render(
      <AceternityFileUpload
        name="file"
        accept="application/pdf,.docx"
        maxSizeMb={20}
        onFilesChangeAction={onFilesChangeAction}
      />,
    );
    const file = new File([new Uint8Array(1.5 * 1024 * 1024)], "lease.pdf", { type: "application/pdf" });
    fireEvent.change(document.querySelector("input[type=file]")!, { target: { files: [file] } });

    expect(onFilesChangeAction).toHaveBeenCalledWith([file]);
    expect(screen.getAllByText("lease.pdf")).toHaveLength(1);
    expect(screen.getByText("1.50 MB")).toBeTruthy();
    expect(screen.queryByText(/application\/pdf/)).toBeNull();
    expect(screen.queryByText(/up to 20 MB/)).toBeNull();
  });
});
