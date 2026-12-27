/** @vitest-environment jsdom */

import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

import ComposeForm from "./ComposeForm";
import { INITIAL_COMPOSE_STATE } from "../constants";

vi.mock("next/dynamic", () => ({
  default: () => function MockEditor({ placeholder }: { placeholder?: string }) {
    return <div>{placeholder}</div>;
  },
}));

afterEach(cleanup);

function renderForm(summary = "") {
  render(
    <ComposeForm
      composeState={{ ...INITIAL_COMPOSE_STATE, summary }}
      folders={[]}
      posting={false}
      postError=""
      onUpdateAction={() => {}}
      onSubmitAction={() => {}}
      onCancelAction={() => {}}
    />,
  );
}

describe("ComposeForm", () => {
  test("counts the title only once its limit is near", () => {
    renderForm("x".repeat(79));
    expect(screen.queryByText("79/100")).toBeNull();
    cleanup();

    renderForm("x".repeat(80));
    expect(screen.getByText("80/100")).toBeTruthy();
  });

  test("gives its guidance inside the fields it is about", () => {
    renderForm();
    expect(screen.getByLabelText("Title").getAttribute("placeholder")).toBe("Is this deposit clause normal?");
    expect(screen.getByText("Include the clause and any dates")).toBeTruthy();
    expect(screen.queryByText(/who replies here|options|identity/i)).toBeNull();
  });

  test("names the urgency group for a screen reader", () => {
    renderForm();
    expect(screen.getByRole("radiogroup", { name: "Urgency" })).toBeTruthy();
  });
});
