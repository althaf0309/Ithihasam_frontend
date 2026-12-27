import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QuickBookingForm } from "@/components/QuickBookingForm";
import { LangProvider } from "@/contexts/LangContext";

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const { toast } = await import("sonner");

function renderForm(props: Partial<Parameters<typeof QuickBookingForm>[0]> = {}) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <LangProvider>
        <QuickBookingForm {...props} />
      </LangProvider>
    </QueryClientProvider>,
  );
}

async function fillValidBooking(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/full name/i), "Anjana K");
  await user.type(screen.getByLabelText(/phone number/i), "9400096518");
  await user.selectOptions(screen.getByLabelText(/service required/i), "Painting Services");
  await user.type(screen.getByLabelText(/city \/ area/i), "Thalassery");
}

describe("QuickBookingForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // The form drops anything submitted within 3s of mount as bot traffic.
    vi.spyOn(Date, "now").mockReturnValue(1_000_000);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("labels every field so it is reachable by name, not placeholder", () => {
    renderForm({ showMessageField: true });

    for (const label of [/full name/i, /email address/i, /phone number/i, /whatsapp number/i, /service required/i, /city \/ area/i, /preferred date/i, /message/i]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
  });

  it("blocks submission and reports the field when the phone number is invalid", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const user = userEvent.setup({ advanceTimers: () => {} });

    renderForm();
    await user.type(screen.getByLabelText(/full name/i), "Anjana K");
    await user.type(screen.getByLabelText(/phone number/i), "12345");
    await user.selectOptions(screen.getByLabelText(/service required/i), "Painting Services");
    await user.type(screen.getByLabelText(/city \/ area/i), "Thalassery");

    vi.spyOn(Date, "now").mockReturnValue(1_010_000);
    await user.click(screen.getByRole("button", { name: /submit booking/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/10-digit mobile number/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("warns with a toast when required fields are empty", async () => {
    // Inline errors alone were easy to miss: if the first invalid field was
    // scrolled out of view, pressing Submit looked like it did nothing.
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const user = userEvent.setup({ advanceTimers: () => {} });

    renderForm();

    vi.spyOn(Date, "now").mockReturnValue(1_010_000);
    await user.click(screen.getByRole("button", { name: /submit booking/i }));

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(fetchSpy).not.toHaveBeenCalled();

    // And every empty required field is still reported inline. An empty form
    // has several, so this asserts on the set rather than a single alert.
    const alerts = await screen.findAllByRole("alert");
    expect(alerts.length).toBeGreaterThan(1);
  });

  it("posts to the Django API, which is the system of record for leads", async () => {
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ message: "Thank you! Your booking request has been received." }),
    });
    vi.stubGlobal("fetch", fetchSpy);
    const user = userEvent.setup({ advanceTimers: () => {} });

    renderForm();
    await fillValidBooking(user);

    vi.spyOn(Date, "now").mockReturnValue(1_010_000);
    await user.click(screen.getByRole("button", { name: /submit booking/i }));

    await waitFor(() => expect(fetchSpy).toHaveBeenCalled());

    const [url, init] = fetchSpy.mock.calls[0];
    expect(String(url)).toMatch(/\/api\/contact\/$/);
    expect(JSON.parse(init.body)).toMatchObject({
      name: "Anjana K",
      phone: "9400096518",
      service: "Painting Services",
      city: "Thalassery",
    });
    await waitFor(() => expect(toast.success).toHaveBeenCalled());
  });

  it("sends the page path and referrer so the lead can be attributed", async () => {
    // The path reached Web3Forms, which only sends an email, but not the
    // Django store that is the system of record. Without it no enquiry could
    // be traced to one of the site's 3,000+ pages or to the channel that sent
    // the visitor, which is the whole point of recording it.
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ message: "Thank you! Your booking request has been received." }),
    });
    vi.stubGlobal("fetch", fetchSpy);
    Object.defineProperty(document, "referrer", {
      value: "https://chatgpt.com/c/abc",
      configurable: true,
    });
    const user = userEvent.setup({ advanceTimers: () => {} });

    renderForm();
    await fillValidBooking(user);

    vi.spyOn(Date, "now").mockReturnValue(1_010_000);
    await user.click(screen.getByRole("button", { name: /submit booking/i }));

    await waitFor(() => expect(fetchSpy).toHaveBeenCalled());

    const backendCall = fetchSpy.mock.calls.find(([url]) =>
      String(url).endsWith("/api/contact/"),
    );
    expect(backendCall).toBeDefined();
    expect(JSON.parse(backendCall![1].body)).toMatchObject({
      referrer: "https://chatgpt.com/c/abc",
    });
    // The path is whatever the test renders at; it must be present, not blank.
    expect(JSON.parse(backendCall![1].body).source_path).toEqual(expect.any(String));
  });

  it("does not fall back to email when the server throttles the request", async () => {
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ detail: "Request was throttled." }),
    });
    vi.stubGlobal("fetch", fetchSpy);
    const user = userEvent.setup({ advanceTimers: () => {} });

    renderForm();
    await fillValidBooking(user);

    vi.spyOn(Date, "now").mockReturnValue(1_010_000);
    await user.click(screen.getByRole("button", { name: /submit booking/i }));

    // Exactly one call: routing a throttled request to Web3Forms would defeat
    // the rate limit the backend just applied.
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("still submits when browser autofill trips the honeypot", async () => {
    // Chrome and password managers fill hidden text inputs regardless of
    // autoComplete="off". Treating that as a bot silently discarded real
    // bookings while showing the customer a success message.
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ message: "Received." }),
    });
    vi.stubGlobal("fetch", fetchSpy);
    const user = userEvent.setup({ advanceTimers: () => {} });

    const { container } = renderForm();
    await fillValidBooking(user);

    const honeypot = container.querySelector<HTMLInputElement>('input[name="ith_hp_field"]');
    expect(honeypot).not.toBeNull();
    honeypot!.value = "autofilled by the browser";

    vi.spyOn(Date, "now").mockReturnValue(1_010_000);
    await user.click(screen.getByRole("button", { name: /submit booking/i }));

    await waitFor(() => expect(fetchSpy).toHaveBeenCalled());
    expect(honeypot!.value).toBe("");
  });

  it("keeps the honeypot out of reach of autofill heuristics", () => {
    const { container } = renderForm();
    const honeypot = container.querySelector<HTMLInputElement>('input[name="ith_hp_field"]');

    // "website", "company" and "url" all attract browser autofill.
    expect(honeypot?.name).not.toMatch(/website|company|url|address|email/i);
    expect(honeypot).toHaveAttribute("autocomplete", "new-password");
    expect(honeypot).toHaveAttribute("readonly");
  });

  it("rejects a submission completed faster than a human could read the form", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const user = userEvent.setup({ advanceTimers: () => {} });

    renderForm();
    await fillValidBooking(user);

    // Date.now() is still at mount time, so no time has passed.
    await user.click(screen.getByRole("button", { name: /submit booking/i }));

    expect(fetchSpy).not.toHaveBeenCalled();
    // Must report the failure, never show a success the customer will trust.
    await waitFor(() => expect(toast.error).toHaveBeenCalled());
  });
});

describe("QuickBookingForm service options", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(Date, "now").mockReturnValue(1_000_000);
  });

  it("offers the maintenance catalogue by default", () => {
    renderForm();
    const select = screen.getByLabelText(/service required/i);

    expect(select).toHaveTextContent("Painting Services");
  });

  it("offers rental items when a page supplies its own list", () => {
    // Rental pages previously showed Pest Control and Electrical, so a visitor
    // wanting a bed had to pick a repair service and the enquiry was wrong.
    renderForm({
      serviceOptions: [
        { value: "Rental — Bed on Rent", label: "Bed on Rent" },
        { value: "Rental — Sofa on Rent", label: "Sofa on Rent" },
      ],
    });
    const select = screen.getByLabelText(/service required/i);

    expect(select).toHaveTextContent("Bed on Rent");
    expect(select).not.toHaveTextContent("Pest Control");
  });
});
