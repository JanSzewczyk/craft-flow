import * as React from "react";

import { vi } from "vitest";

import preview from "~/.storybook/preview";

import { TabCount } from "./tab-count";

vi.mock("~/features/projects/server/services/projects-list.service", () => ({
  getCachedProjectStatusCounts: vi.fn()
}));

// TabCount is an async Server Component — not renderable in browser-based Storybook.
// Stories use render: () => null to satisfy the Storybook indexer without triggering the async render.
const meta = preview.meta({
  component: TabCount,
  parameters: { layout: "centered" },
  title: "Features/Projects/Tab Count"
});

export const DraftCount = meta.story({
  args: { status: "DRAFT", userId: "user-1" },
  render: () => React.createElement(React.Fragment, null)
});

export const ActiveCount = meta.story({
  args: { status: "ACTIVE", userId: "user-1" },
  render: () => React.createElement(React.Fragment, null)
});
