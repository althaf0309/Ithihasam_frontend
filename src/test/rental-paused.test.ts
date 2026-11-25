import { describe, expect, it } from "vitest";

import { rentalCities } from "@/lib/rental-catalogue";

describe("paused rental cities", () => {
  it("pauses Trivandrum and leaves the other cities open", () => {
    const bySlug = Object.fromEntries(rentalCities.map((city) => [city.slug, city]));

    expect(bySlug.trivandrum?.bookingPaused).toBe(true);
    expect(bySlug.kochi?.bookingPaused).toBeFalsy();
    expect(bySlug.kozhikode?.bookingPaused).toBeFalsy();
  });

  it("gives every paused city a note in both languages", () => {
    // A paused city with no note would render nothing at all, and the form
    // would be hidden with no explanation — worse than leaving it open.
    for (const city of rentalCities.filter((c) => c.bookingPaused)) {
      expect(city.bookingPausedNote, `${city.slug} has no note`).toBeTruthy();
      expect(city.bookingPausedNote!.length).toBeGreaterThan(40);

      expect(city.bookingPausedNoteMl, `${city.slug} has no Malayalam note`).toBeTruthy();
      expect(city.bookingPausedNoteMl!).toMatch(/[ഀ-ൿ]/);
    }
  });

  it("keeps every page's content, pausing only the booking", () => {
    // The whole point of the flag: the city stays on the site with its
    // localities and copy intact, so the rankings survive until it reopens.
    const trivandrum = rentalCities.find((city) => city.slug === "trivandrum");

    expect(trivandrum).toBeDefined();
    expect(trivandrum!.localities.length).toBe(8);
    expect(trivandrum!.demandDriver.length).toBeGreaterThan(40);
    expect(trivandrum!.propertyMix.length).toBeGreaterThan(20);
  });

  it("says plainly that requests are not being accepted", () => {
    const note = rentalCities.find((city) => city.slug === "trivandrum")!.bookingPausedNote!;

    expect(note.toLowerCase()).toContain("not accepting");
    expect(note.toLowerCase()).toMatch(/temporar|restor/);
  });
});
