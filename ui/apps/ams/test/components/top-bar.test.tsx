// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

import { TopBar } from "@/base/frame";

import { renderApp } from "../render";

const nav = vi.hoisted(() => ({ pathname: "/talks/1", back: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ back: nav.back, push: nav.push }),
}));

beforeEach(() => {
  nav.pathname = "/talks/1";
  nav.back.mockClear();
  nav.push.mockClear();
});

test("the grey bar's first row holds the time-zone switch and Search, with its label", () => {
  renderApp(<TopBar signOut={null} />);
  expect(screen.getByRole("button", { name: "Show times in Local" })).toBeInTheDocument();
  const search = screen.getByRole("link", { name: "Search" });
  expect(search).toHaveAttribute("href", "/search");
  expect(search).toHaveTextContent("Search");
});

test("its second row holds Back, My Schedule, sign-out and Menu, each with its label", () => {
  renderApp(<TopBar signOut={<button type="button">Sign Out</button>} />);
  expect(screen.getByRole("button", { name: "Back" })).toHaveTextContent("Back");
  const schedule = screen.getByRole("link", { name: "My Schedule" });
  expect(schedule).toHaveAttribute("href", "/schedule");
  expect(schedule).toHaveTextContent("My Schedule");
  expect(screen.getByRole("button", { name: "Sign Out" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Menu" })).toHaveTextContent("Menu");
});

test("Home offers no Back", () => {
  nav.pathname = "/";
  renderApp(<TopBar signOut={null} />);
  expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
});

test("Back returns to the page before, and with no page before it goes Home", () => {
  renderApp(<TopBar signOut={null} />);
  window.history.pushState({}, "", "/talks/1");
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(nav.back).toHaveBeenCalled();

  vi.spyOn(window.history, "length", "get").mockReturnValue(1);
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  expect(nav.push).toHaveBeenCalledWith("/");
});

test("the menu opens on AMS's buttons and closes when one is chosen", async () => {
  renderApp(<TopBar signOut={null} />);
  fireEvent.click(screen.getByRole("button", { name: "Menu" }));
  const menu = await screen.findByRole("dialog", { name: "Menu" });
  expect(within(menu).getAllByRole("link")).toHaveLength(11);
  fireEvent.click(within(menu).getByRole("link", { name: "Events" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

test("the tab on the screen's left edge opens the menu too", async () => {
  renderApp(<TopBar signOut={null} />);
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
  expect(await screen.findByRole("dialog", { name: "Menu" })).toBeInTheDocument();
});

test("the open menu's close button is named in the app's own words", async () => {
  renderApp(<TopBar signOut={null} />);
  fireEvent.click(screen.getByRole("button", { name: "Menu" }));
  expect(await screen.findByRole("button", { name: "Close menu" })).toBeInTheDocument();
});
