import {
  addDays,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { useState } from "react";
import { Card } from "@/shared/components/Card";

const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function buildCalendarDays(reference: Date): Date[] {
  const start = startOfWeek(startOfMonth(reference), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(reference), { weekStartsOn: 0 });
  const days: Date[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}

export function UpcomingDeadlines({ eventDays = [] }: { eventDays?: number[] }) {
  const today = new Date();
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const days = buildCalendarDays(today);

  return (
    <Card variant="default" padding="none" className="h-full p-4">
      <h2 className="text-sm font-semibold text-fg-primary">Upcoming Deadlines</h2>

      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="text-[10px] font-medium text-fg-secondary">
            {label}
          </span>
        ))}

        {days.map((day) => {
          const inMonth = isSameMonth(day, today);
          const dayNumber = day.getDate();
          const isSelected = inMonth && dayNumber === selectedDay;
          const hasEvent = inMonth && eventDays.includes(dayNumber);
          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => inMonth && setSelectedDay(dayNumber)}
              aria-label={format(day, "MMMM d, yyyy")}
              aria-pressed={isSelected}
              className={`mx-auto flex h-7 w-7 items-center justify-center rounded-md text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary ${
                isSelected
                  ? "bg-accent-primary font-semibold text-white"
                  : isSameDay(day, today)
                    ? "font-semibold text-fg-primary ring-1 ring-accent-primary/60"
                    : inMonth
                      ? `text-fg-primary hover:bg-bg-elevated ${hasEvent ? "underline decoration-accent-primary decoration-2 underline-offset-4" : ""}`
                      : "text-fg-secondary/35 hover:bg-bg-elevated/40"
              }`}
            >
              {dayNumber}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
