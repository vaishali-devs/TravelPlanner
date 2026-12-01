import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ActivityCalendar from "./ActivityCalendar.jsx";

const activities = [
  { id: 1, title: "Beach", date: "2026-11-10", time: "10:00", location: "Baga", notes: "Morning swim" },
  { id: 2, title: "Dinner", date: "2026-11-10", time: "20:00", location: "", notes: "" },
  { id: 3, title: "Fort visit", date: "2026-11-11", time: "", location: "Aguada", notes: "" },
  { id: 4, title: "Return flight", date: "2026-12-01", time: "09:00", location: "Airport", notes: "" },
];

describe("ActivityCalendar", () => {
  it("displays activities on their scheduled dates and shows selected date activities", () => {
    render(
      <ActivityCalendar
        activities={activities}
        startDate="2026-11-10"
        endDate="2026-12-01"
      />
    );

    expect(screen.getByRole("heading", { name: "November 2026" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10 Nov 2026, 2 activities" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "11 Nov 2026, 1 activity" })).toBeInTheDocument();

    const selectedPanel = screen.getByRole("region", { name: "Selected date activities" });
    expect(within(selectedPanel).getByRole("heading", { name: "Activities for 10 Nov 2026" })).toBeInTheDocument();
    expect(within(selectedPanel).getByText("Beach")).toBeInTheDocument();
    expect(within(selectedPanel).getByText("Dinner")).toBeInTheDocument();
    expect(within(selectedPanel).queryByText("Fort visit")).not.toBeInTheDocument();
  });

  it("allows selecting another date including dates without activities", async () => {
    render(
      <ActivityCalendar
        activities={activities}
        startDate="2026-11-10"
        endDate="2026-12-01"
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "11 Nov 2026, 1 activity" }));

    const selectedPanel = screen.getByRole("region", { name: "Selected date activities" });
    expect(within(selectedPanel).getByRole("heading", { name: "Activities for 11 Nov 2026" })).toBeInTheDocument();
    expect(within(selectedPanel).getByText("Fort visit")).toBeInTheDocument();
    expect(within(selectedPanel).queryByText("Beach")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "12 Nov 2026" }));
    expect(within(selectedPanel).getByText("No activities scheduled for 12 Nov 2026.")).toBeInTheDocument();
  });

  it("navigates between months and shows activities in the new month", async () => {
    render(
      <ActivityCalendar
        activities={activities}
        startDate="2026-11-10"
        endDate="2026-12-01"
      />
    );

    await userEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("heading", { name: "December 2026" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "1 Dec 2026, 1 activity" }));
    const selectedPanel = screen.getByRole("region", { name: "Selected date activities" });
    expect(within(selectedPanel).getByText("Return flight")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("heading", { name: "November 2026" })).toBeInTheDocument();
  });

  it("calls onEdit and onDelete for activities on the selected date", async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <ActivityCalendar
        activities={activities}
        startDate="2026-11-10"
        endDate="2026-12-01"
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    const selectedPanel = screen.getByRole("region", { name: "Selected date activities" });
    await userEvent.click(within(selectedPanel).getAllByRole("button", { name: "Edit" })[0]);
    await userEvent.click(within(selectedPanel).getAllByRole("button", { name: "Delete" })[1]);

    expect(onEdit).toHaveBeenCalledWith(activities[0]);
    expect(onDelete).toHaveBeenCalledWith(activities[1]);
  });
});
