import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmptyState } from "@/components/states/EmptyState";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Pills } from "@/components/ui/Pills";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";

const render = renderToStaticMarkup;

describe("base components", () => {
  it("a button does not submit a form unless asked", () => {
    expect(render(<Button>Save</Button>)).toContain('type="button"');
    expect(render(<Button type="submit" variant="primary">Save</Button>)).toContain('type="submit"');
  });

  it("an input and a select are tied to their labels", () => {
    for (const html of [
      render(<Input label="Name" />),
      render(
        <Select label="Set">
          <option>Base</option>
        </Select>,
      ),
    ]) {
      const id = /for="([^"]+)"/.exec(html)?.[1];
      expect(id).toBeTruthy();
      expect(html).toContain(`id="${id}"`);
    }
  });

  it("pills mark the current page only", () => {
    const items = [{ href: "/a", label: "A" }, { href: "/b", label: "B" }];
    const html = render(<Pills label="Sections" items={items} current="/b" />);
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="page"[^>]*href="\/b"/);
  });

  it("a segmented control is a named radio group with one choice", () => {
    const html = render(
      <SegmentedControl label="View" name="view" value="grid" onChange={() => {}} options={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }]} />,
    );
    expect(html).toContain("<legend");
    expect(html.match(/checked=""/g)).toHaveLength(1);
  });

  it("a table has a caption and column headers", () => {
    const html = render(
      <Table caption="Cards" columns={["Name", "Value"]}>
        <tr>
          <td>Pikachu</td>
          <td>$1.00</td>
        </tr>
      </Table>,
    );
    expect(html).toContain("Cards</caption>");
    expect(html.match(/<th scope="col"/g)).toHaveLength(2);
  });

  it("a dialog is named by its title and has a close button", () => {
    const html = render(
      <Dialog open={false} title="Remove card" onClose={() => {}}>
        Sure?
      </Dialog>,
    );
    const id = /aria-labelledby="([^"]+)"/.exec(html)?.[1];
    expect(html).toContain(`id="${id}"`);
    expect(html).toContain('aria-label="Close"');
  });

  it("an empty state may carry an icon and an action", () => {
    const html = render(<EmptyState title="Nothing" icon="+" action={<Button>Add</Button>} />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("Add</button>");
  });
});
