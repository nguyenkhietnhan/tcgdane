import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { Options } from "@/lib/explore/data";
import { type ExploreParams, SORTS } from "@/lib/explore/params";

function Check({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="flex h-8 items-center gap-2 text-sm">
      <input type="checkbox" name={name} value="1" defaultChecked={checked} />
      {label}
    </label>
  );
}

/** An ordinary GET form: the filters live in the address, and applying them starts at page 1. */
export function Filters({ params, options, signedIn }: { params: ExploreParams; options: Options; signedIn: boolean }) {
  return (
    <Form action="/explore" className="flex flex-wrap items-end gap-3">
      <Input label="Name or number" name="q" type="search" defaultValue={params.q} maxLength={100} className="w-44" />
      <Select label="Set" name="set" defaultValue={params.set ?? ""} className="w-44">
        <option value="">All sets</option>
        {options.sets.map((set) => (
          <option key={set.id} value={set.id}>
            {set.name}
          </option>
        ))}
      </Select>
      <Select label="Rarity" name="rarity" defaultValue={params.rarity} className="w-36">
        <option value="">All rarities</option>
        {options.rarities.map((rarity) => (
          <option key={rarity}>{rarity}</option>
        ))}
      </Select>
      {signedIn ? (
        <Select label="Owned" name="owned" defaultValue={params.owned}>
          <option value="">All cards</option>
          <option value="yes">Owned</option>
          <option value="no">Not owned</option>
        </Select>
      ) : null}
      <Select label="Sort" name="sort" defaultValue={params.sort}>
        {SORTS.map((sort) => (
          <option key={sort.value} value={sort.value}>
            {sort.label}
          </option>
        ))}
      </Select>
      <Check name="priced" label="Has price" checked={params.priced} />
      {signedIn ? <Check name="manual" label="Has manual price" checked={params.manual} /> : null}
      {params.view === "list" ? <input type="hidden" name="view" value="list" /> : null}
      <Button type="submit" variant="primary">
        Apply
      </Button>
      <Link href="/explore" className="flex h-8 items-center text-sm underline">
        Clear filters
      </Link>
    </Form>
  );
}
