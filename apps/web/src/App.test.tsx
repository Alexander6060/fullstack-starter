import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { App } from "./App";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("posts a note and clears the message", async () => {
  const user = userEvent.setup();
  const entry = { name: "Ada", message: "Hello!" };
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(
      Response.json({ ...entry, id: "1", createdAt: "2026-01-01T00:00:00Z" }, { status: 201 }),
    );
  vi.stubGlobal("fetch", request);
  render(<App />);
  await screen.findByText(/No notes yet/);
  await user.type(screen.getByLabelText("Your name"), entry.name);
  const message = screen.getByLabelText<HTMLTextAreaElement>("Message");
  await user.type(message, entry.message);
  await user.click(screen.getByRole("button", { name: "Post note" }));
  expect(request).toHaveBeenLastCalledWith(
    "/api/entries",
    expect.objectContaining({ method: "POST", body: JSON.stringify(entry) }),
  );
  expect(await screen.findByText(entry.message)).toBeTruthy();
  expect(message.value).toBe("");
});

test("can retry a failed request", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json([])),
  );
  render(<App />);
  await userEvent.click(await screen.findByRole("button", { name: "Retry" }));
  expect(await screen.findByText(/No notes yet/)).toBeTruthy();
});
