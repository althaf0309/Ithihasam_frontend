import { describe, expect, it } from "vitest";

import { rentalCities } from "@/lib/rental-catalogue";

describe("paused rental cities", () => {
  it("pauses Trivandrum and Kozhikode, leaving Kochi open", () => {
    const bySlug = Object.fromEntries(rentalCities.map((city) => [city.slug, city]));

    expect(bySlug.trivandrum?.bookingPaused).toBe(true);
    expect(bySlug.kozhikode?.bookingPaused).toBe(true);
    expect(bySlug.kochi?.bookingPaused).toBeFalsy();
  });

  it("still serves a rental city somewhere", () => {
    // If every city were paused the whole section would be dead weight: pages
    // that rank, take no bookings, and cannot be found by anyone who needs
    // one. That is a decision to make deliberately, not to arrive at by
    // pausing cities one at a time.
    expect(rentalCities.some((city) => !city.bookingPaused)).toBe(true);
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
    for (const slug of ["trivandrum", "kozhikode"]) {
      const city = rentalCities.find((entry) => entry.slug === slug);

      expect(city, `${slug} is missing`).toBeDefined();
      expect(city!.localities.length).toBe(8);
      expect(city!.demandDriver.length).toBeGreaterThan(40);
      expect(city!.propertyMix.length).toBeGreaterThan(20);
    }
  });

  it("says plainly that requests are not being accepted", () => {
    for (const city of rentalCities.filter((entry) => entry.bookingPaused)) {
      const note = city.bookingPausedNote!.toLowerCase();

      expect(note, `${city.slug}`).toContain("not accepting");
      expect(note, `${city.slug}`).toMatch(/temporar|restor/);
      // The notice must name the city, or a reader cannot tell which one is
      // closed when two are.
      expect(note).toContain(city.name.toLowerCase());
    }
  });
});
