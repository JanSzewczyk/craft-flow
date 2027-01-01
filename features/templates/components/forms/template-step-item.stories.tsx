import { Sortable, SortableItem } from "@szum-tech/design-system";
import type * as React from "react";
import { expect, fn, waitFor, within } from "storybook/test";
import preview from "~/.storybook/preview";
import { TemplateStepItemForm } from "./template-step-item";

const MOCK_STEP_ID = "story-step-id";

/**
 * Decorator that wraps TemplateStepItemForm in the required Sortable + SortableItem context.
 * SortableItemHandle requires a Sortable ancestor to function correctly.
 */
function SortableDecorator(Story: React.ComponentType) {
  return (
    <Sortable getItemValue={(s) => s.id} onValueChange={() => {}} strategy="vertical" value={[{ id: MOCK_STEP_ID }]}>
      <SortableItem asChild value={MOCK_STEP_ID}>
        <div>
          <Story />
        </div>
      </SortableItem>
    </Sortable>
  );
}

const meta = preview.meta({
  component: TemplateStepItemForm,
  decorators: [SortableDecorator],
  parameters: {
    layout: "padded"
  },
  title: "Features/Templates/Forms/Template Step Item"
});

export const Default = meta.story({
  args: {
    canRemove: true,
    onRemove: fn(),
    onUpdate: fn(),
    templateStep: { description: "Analiza kosztów", title: "Wycena" }
  }
});

Default.test("Renders step title and description", async ({ canvas }) => {
  await expect(canvas.getByText("Wycena")).toBeVisible();
  await expect(canvas.getByText("Analiza kosztów")).toBeVisible();
});

Default.test("Renders both Edit and Remove buttons when canRemove is true", async ({ canvas }) => {
  // SortableItemHandle adds a drag handle button, so there are 3 buttons total: handle + edit + remove
  const buttons = canvas.getAllByRole("button");
  await expect(buttons).toHaveLength(3);
});

Default.test("Calls onRemove when remove button is clicked", async ({ canvas, args, userEvent }) => {
  const buttons = canvas.getAllByRole("button");
  // Buttons: 0=drag handle, 1=edit, 2=remove
  const removeButton = buttons[2];
  await expect(removeButton).toBeDefined();
  await userEvent.click(removeButton!);
  await waitFor(async () => {
    await expect(args.onRemove).toHaveBeenCalledOnce();
  });
});

export const CannotRemove = meta.story({
  args: {
    canRemove: false,
    onRemove: fn(),
    onUpdate: fn(),
    templateStep: { description: null, title: "Odbiór" }
  }
});

CannotRemove.test("Renders step title without description when description is null", async ({ canvas }) => {
  await expect(canvas.getByText("Odbiór")).toBeVisible();
  await expect(canvas.queryByText(/opis/i)).toBeNull();
});

CannotRemove.test("Renders only Edit button when canRemove is false", async ({ canvas }) => {
  // SortableItemHandle adds a drag handle button, so there are 2 buttons: handle + edit
  const buttons = canvas.getAllByRole("button");
  await expect(buttons).toHaveLength(2);
});

export const OpenEditDialog = meta.story({
  args: {
    canRemove: true,
    onRemove: fn(),
    onUpdate: fn(),
    templateStep: { description: null, title: "Pomiary" }
  }
});

OpenEditDialog.test("Opens edit dialog when Edit button is clicked", async ({ canvas, userEvent }) => {
  const buttons = canvas.getAllByRole("button");
  // Buttons: 0=drag handle, 1=edit, 2=remove
  const editButton = buttons[1];
  await expect(editButton).toBeDefined();
  await userEvent.click(editButton!);

  await waitFor(async () => {
    await expect(within(document.body).getByText("Edytuj etap")).toBeVisible();
  });
});

OpenEditDialog.test("Edit dialog shows pre-filled step title", async ({ canvas, userEvent }) => {
  const buttons = canvas.getAllByRole("button");
  // Buttons: 0=drag handle, 1=edit, 2=remove
  const editButton = buttons[1];
  await userEvent.click(editButton!);

  await waitFor(async () => {
    const titleInput = within(document.body).getByLabelText("Nazwa etapu");
    await expect(titleInput).toHaveValue("Pomiary");
  });
});
