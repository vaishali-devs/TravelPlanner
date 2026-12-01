import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TripDetailsPage from "./TripDetailsPage.jsx";
import { getActivities, getTrip } from "../services/api.js";

vi.mock("../services/api.js");

const trip = {
  id: 1,
  name: "Goa Trip",
  destination: "Goa",
  start_date: "2026-11-10",
  end_date: "2026-11-14",
  budget: 20000,
  status: "upcoming",
  description: "Beach getaway",
};

const activities = [
  { id: 1, title: "Beach", date: "2026-11-10", time: "10:00", location: "Baga", notes: "" },
  { id: 2, title: "Fort visit", date: "2026-11-11", time: "", location: "Aguada", notes: "" },
];

function renderPage() {
  render(
    <MemoryRouter initialEntries={["/trips/1"]}>
      <Routes>
        <Route path="/trips/:id" element={<TripDetailsPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("TripDetailsPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getTrip.mockResolvedValue(trip);
    getActivities.mockResolvedValue(activities);
  });

  it("shows the itinerary list by default and switches between list and calendar views", async () => {
    renderPage();

    expect(await screen.findByText("Goa Trip")).toBeInTheDocument();
    const listButton = screen.getByRole("button", { name: "List" });
    const calendarButton = screen.getByRole("button", { name: "Calendar" });

    expect(listButton).toHaveAttribute("aria-pressed", "true");
    expect(calendarButton).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("heading", { name: "10 Nov 2026" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "11 Nov 2026" })).toBeInTheDocument();

    await userEvent.click(calendarButton);

    expect(calendarButton).toHaveAttribute("aria-pressed", "true");
    expect(listButton).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("heading", { name: "November 2026" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "11 Nov 2026, 1 activity" }));
    const selectedPanel = screen.getByRole("region", { name: "Selected date activities" });
    expect(within(selectedPanel).getByText("Fort visit")).toBeInTheDocument();

    await userEvent.click(listButton);
    expect(screen.getByRole("heading", { name: "10 Nov 2026" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "November 2026" })).not.toBeInTheDocument();
  });
});
