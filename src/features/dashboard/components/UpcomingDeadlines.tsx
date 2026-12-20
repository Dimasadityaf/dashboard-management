import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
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

export function UpcomingDeadlines({ events = [] }: { events?: string[] }) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState(() => format(today, "yyyy-MM-dd"));
  const days = buildCalendarDays(viewMonth);
  const eventDates = new Set(events);

  return (
    <Card variant="default" padding="none" className="h-full p-4">
      <h2 className="text-sm font-semibold text-fg-primary">Upcoming Deadlines</h2>

      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => setViewMonth((month) => startOfMonth(addMonths(month, -1)))}
          className="flex h-6 w-6 items-center justify-center rounded-md text-fg-secondary transition-colors hover:bg-bg-elevated hover:text-fg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
        >
          <ChevronLeft size={14} aria-hidden="true" />
        </button>
        <span className="text-xs font-medium text-fg-primary" aria-live="polite">
          {format(viewMonth, "MMMM yyyy")}
        </span>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => setViewMonth((month) => startOfMonth(addMonths(month, 1)))}
          className="flex h-6 w-6 items-center justify-center rounded-md text-fg-secondary transition-colors hover:bg-bg-elevated hover:text-fg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
        >
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="text-[10px] font-medium text-fg-secondary">
            {label}
          </span>
        ))}

        {days.map((day) => {
          const inMonth = isSameMonth(day, viewMonth);
          const dateKey = format(day, "yyyy-MM-dd");
          const hasEvent = inMonth && eventDates.has(dateKey);
          const isSelected = dateKey === selectedDate;
          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => inMonth && setSelectedDate(dateKey)}
              aria-label={format(day, "MMMM d, yyyy")}
              aria-pressed={isSelected}
              data-event={hasEvent ? "true" : undefined}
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
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
