import { describe, expect, it } from "vitest";
import { countSignUp, withSignUpMarker, withoutSignUpMarker } from "@/lib/analytics/sign-up-marker";

describe("sign-up marker", () => {
  it("is added to a plain path and taken off again", () => {
    expect(withSignUpMarker("/portfolio")).toBe("/portfolio?signup=google");
    expect(withoutSignUpMarker("/portfolio?signup=google")).toBe("/portfolio");
  });

  it("keeps the query and the fragment", () => {
    const marked = withSignUpMarker("/explore?q=mew%20ex&page=2#top");
    expect(marked).toBe("/explore?q=mew%20ex&page=2&signup=google#top");
    expect(withoutSignUpMarker(marked)).toBe("/explore?q=mew%20ex&page=2#top");
  });

  it("finds nothing in an address without it", () => {
    expect(withoutSignUpMarker("/portfolio")).toBeNull();
    expect(withoutSignUpMarker("/explore?signup=email")).toBeNull();
  });

  it("counts one sign-up for a marked address, and none after the marker is off", () => {
    let address = "/portfolio?signup=google";
    let counted = 0;
    const visit = () => countSignUp(address, () => counted++, (rest) => (address = rest));
    visit();
    visit();
    expect(counted).toBe(1);
    expect(address).toBe("/portfolio");
  });
});
