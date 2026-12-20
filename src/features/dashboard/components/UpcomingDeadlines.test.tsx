import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { addMonths, format, startOfMonth } from "date-fns";
import { afterEach, describe, expect, it } from "vitest";
import { UpcomingDeadlines } from "./UpcomingDeadlines";

afterEach(cleanup);

describe("UpcomingDeadlines", () => {
  const today = new Date();
  const nextMonthDate = addMonths(startOfMonth(today), 1);
  nextMonthDate.setDate(15);
  const nextMonthKey = format(nextMonthDate, "yyyy-MM-dd");
  const nextMonthLabel = format(nextMonthDate, "MMMM d, yyyy");

  it("navigates between months and marks event days in the matching month", () => {
    render(<UpcomingDeadlines events={[nextMonthKey]} />);

    expect(screen.getByText(format(today, "MMMM yyyy"))).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: nextMonthLabel })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));

    expect(screen.getByText(format(nextMonthDate, "MMMM yyyy"))).toBeInTheDocument();
    const eventDay = screen.getByRole("button", { name: nextMonthLabel });
    expect(eventDay).toHaveAttribute("data-event", "true");
    expect(eventDay).not.toHaveAttribute("aria-pressed", "true");

    fireEvent.click(eventDay);
    expect(eventDay).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText(format(today, "MMMM yyyy"))).toBeInTheDocument();
  });

  it("renders without events", () => {
    render(<UpcomingDeadlines />);
    expect(screen.getByRole("heading", { name: "Upcoming Deadlines" })).toBeInTheDocument();
  });
});
