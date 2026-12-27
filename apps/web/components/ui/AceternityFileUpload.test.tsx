/** @vitest-environment jsdom */

import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import AceternityFileUpload from "./AceternityFileUpload";

const MB = 1024 * 1024;
const PDF = "application/pdf";
const file = (name: string, type: string, size = 10) => new File([new Uint8Array(size)], name, { type });
const lease = file("lease.pdf", PDF, 1.5 * MB);
const photo = file("photo.png", "image/png");

const onFilesChangeAction = vi.fn();
beforeEach(() => {
  render(
    <AceternityFileUpload
      name="file"
      accept="application/pdf,.docx"
      maxSizeMb={20}
      onFilesChangeAction={onFilesChangeAction}
    />,
  );
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const drop = (...files: File[]) =>
  fireEvent.drop(document.querySelector(".acet-file-upload")!, {
    dataTransfer: {
      files,
      items: files.map((item) => ({ kind: "file", type: item.type, getAsFile: () => item })),
      types: ["Files"],
    },
  });
const choose = (...files: File[]) =>
  fireEvent.change(document.querySelector("input[type=file]")!, { target: { files } });

describe("AceternityFileUpload", () => {
  test("says what it takes", () => {
    expect(
      screen.getByRole("button", { name: "Choose a lease file: PDF or Word, up to 20 MB" }),
    ).toBeTruthy();
    // The button is the only stop for the keyboard.
    expect(document.querySelector(".acet-file-upload")?.hasAttribute("tabindex")).toBe(false);
  });

  // It used to add a second card with the name again and the raw MIME type,
  // which ran out of the panel.
  test("shows a chosen file in the same place, once, with its size", async () => {
    choose(lease);

    expect(await screen.findAllByText("lease.pdf")).toHaveLength(1);
    expect(onFilesChangeAction).toHaveBeenCalledWith([lease]);
    expect(screen.getByText("1.50 MB")).toBeTruthy();
    expect(screen.queryByText(/application\/pdf/)).toBeNull();
    expect(screen.queryByText(/up to 20 MB/)).toBeNull();
  });
});

// A refused drop used to say nothing and to take the chosen file away, and the
// file dialog, where "All files" gets past the filter, took anything.
describe("a file it cannot take", () => {
  const cases: [string, File[], string][] = [
    ["another type", [photo], "photo.png is not a PDF or .docx file."],
    ["the older Word format", [file("lease.doc", "application/msword")], "lease.doc is not a PDF or .docx file."],
    ["too large", [file("scan.pdf", PDF, 20 * MB + 1)], "scan.pdf is larger than 20 MB."],
    // Making it smaller would not help, so the size is not what it hears about.
    ["another type and too large", [file("tour.mov", "video/quicktime", 20 * MB + 1)], "tour.mov is not a PDF or .docx file."],
  ];

  test.each(cases)("says why when dropped: %s", async (_, files, reason) => {
    drop(...files);
    expect((await screen.findByRole("alert")).textContent).toBe(reason);
    expect(onFilesChangeAction).not.toHaveBeenCalled();
  });

  test.each(cases)("says why when chosen in the dialog: %s", async (_, files, reason) => {
    choose(...files);
    expect((await screen.findByRole("alert")).textContent).toBe(reason);
    expect(onFilesChangeAction).not.toHaveBeenCalled();
  });

  test.each([
    ["two leases", [lease, file("addendum.pdf", PDF)]],
    ["a lease and a photo", [lease, photo]],
  ])("asks for one file when several are dropped: %s", async (_, files) => {
    drop(...files);
    expect((await screen.findByRole("alert")).textContent).toBe("Add one file at a time.");
    expect(onFilesChangeAction).not.toHaveBeenCalled();
  });

  test("leaves the chosen file in place, and the reason goes with the next good one", async () => {
    choose(lease);
    await screen.findByText("lease.pdf");
    drop(photo);
    await screen.findByRole("alert");

    expect(screen.getByText("lease.pdf")).toBeTruthy();
    expect(onFilesChangeAction).toHaveBeenCalledOnce();

    drop(file("signed.pdf", PDF));
    await screen.findByText("signed.pdf");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

// The server goes by either one, and some systems give a PDF no type of its own.
test("a PDF is known by its extension when its type is not", async () => {
  drop(file("lease.PDF", "application/force-download"));
  expect(await screen.findByText("lease.PDF")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
});
