"use client";

import { type ComponentProps, type ReactNode, useContext, useState, useSyncExternalStore } from "react";
import { SelectedPrinting } from "@/components/browse/selected-printing";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { AddHoldingForm } from "./AddHoldingForm";

const TITLE = "Add to portfolio";
const noSubscription = () => () => {};

/** The add form, started on the printing chosen on the card page. */
export function ChosenHoldingForm(props: ComponentProps<typeof AddHoldingForm>) {
  return <AddHoldingForm {...props} initialVariantId={useContext(SelectedPrinting)} />;
}

/** The price box's button. What it opens is made anew each time, so a closed form keeps nothing. */
export function AddToPortfolio({ children }: { children?: ReactNode }) {
  // Off until the page is interactive, so no click is lost.
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" className="mt-2 w-full" disabled={!ready || !children} onClick={() => setOpen(true)}>
        {TITLE}
      </Button>
      {open ? (
        <Dialog open title={TITLE} onClose={() => setOpen(false)}>
          <section aria-label={TITLE}>{children}</section>
        </Dialog>
      ) : null}
    </>
  );
}
