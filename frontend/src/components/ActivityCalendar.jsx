import { useMemo, useState } from "react";
import { formatDate } from "../format.js";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Parse "YYYY-MM-DD" by parts so timezone offsets never shift the calendar day.
function parseIsoDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return { year, month, day };
}

function toIsoDate(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getTodayIso() {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function formatMonthYear(year, month) {
  return new Date(year, month - 1, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

function shiftMonth(year, month, delta) {
  const shifted = new Date(year, month - 1 + delta, 1);
  return { year: shifted.getFullYear(), month: shifted.getMonth() + 1 };
}

function buildCalendarDays(year, month) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, isoDate: toIsoDate(year, month, day) });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

function groupActivitiesByDate(activities) {
  const map = new Map();
  for (const activity of activities) {
    const list = map.get(activity.date);
    if (list) {
      list.push(activity);
    } else {
      map.set(activity.date, [activity]);
    }
  }
  return map;
}

export default function ActivityCalendar({ activities, startDate, endDate, onEdit, onDelete }) {
  const initialDate = activities[0]?.date || startDate || getTodayIso();
  const initialParts = parseIsoDate(initialDate);

  const [viewMonth, setViewMonth] = useState({ year: initialParts.year, month: initialParts.month });
  const [selectedDate, setSelectedDate] = useState(initialDate);

  const activitiesByDate = useMemo(() => groupActivitiesByDate(activities), [activities]);
  const calendarCells = useMemo(
    () => buildCalendarDays(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month]
  );

  const selectedActivities = activitiesByDate.get(selectedDate) || [];
  const monthLabel = formatMonthYear(viewMonth.year, viewMonth.month);

  return (
    <div className="space-y-5">
      <div className="rounded border border-gray-200 bg-white p-3 sm:p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-gray-900">{monthLabel}</h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setViewMonth((prev) => shiftMonth(prev.year, prev.month, -1))}
              aria-label="Previous month"
              className="rounded border border-gray-300 px-2.5 py-1 text-sm text-gray-700 hover:bg-gray-50"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => setViewMonth((prev) => shiftMonth(prev.year, prev.month, 1))}
              aria-label="Next month"
              className="rounded border border-gray-300 px-2.5 py-1 text-sm text-gray-700 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-t border-l border-gray-200 text-center text-xs font-medium text-gray-500">
          {WEEKDAYS.map((weekday) => (
            <div key={weekday} className="border-r border-b border-gray-200 bg-gray-50 py-2">
              {weekday}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 border-l border-gray-200">
          {calendarCells.map((cell, index) => {
            if (!cell) {
              return (
                <div
                  key={`empty-${index}`}
                  aria-hidden="true"
                  className="min-h-12 border-r border-b border-gray-200 bg-gray-50/60 sm:min-h-24"
                />
              );
            }

            const dayActivities = activitiesByDate.get(cell.isoDate) || [];
            const isSelected = cell.isoDate === selectedDate;
            const inTripRange =
              (!startDate || cell.isoDate >= startDate) && (!endDate || cell.isoDate <= endDate);

            const countLabel =
              dayActivities.length === 1
                ? "1 activity"
                : dayActivities.length > 1
                  ? `${dayActivities.length} activities`
                  : "";
            const ariaLabel = countLabel ? `${formatDate(cell.isoDate)}, ${countLabel}` : formatDate(cell.isoDate);

            return (
              <button
                key={cell.isoDate}
                type="button"
                onClick={() => setSelectedDate(cell.isoDate)}
                aria-label={ariaLabel}
                aria-pressed={isSelected}
                className={`flex min-h-12 min-w-0 flex-col items-stretch border-r border-b border-gray-200 p-1 text-left transition-colors sm:min-h-24 sm:p-1.5 ${
                  isSelected
                    ? "bg-blue-50 ring-2 ring-inset ring-blue-500"
                    : inTripRange
                      ? "bg-white hover:bg-gray-50"
                      : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                }`}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center self-end rounded-full text-xs font-medium sm:self-start ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : inTripRange
                        ? "text-gray-900"
                        : "text-gray-400"
                  }`}
                >
                  {cell.day}
                </span>

                {dayActivities.length > 0 && (
                  <>
                    <div className="mt-auto flex items-center justify-center gap-1 pt-1 sm:hidden">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                      <span className="text-[10px] font-medium text-blue-700">{dayActivities.length}</span>
                    </div>

                    <div className="mt-1 hidden space-y-1 sm:block">
                      {dayActivities.slice(0, 2).map((activity) => (
                        <div
                          key={activity.id}
                          className="truncate rounded bg-blue-100 px-1.5 py-0.5 text-[11px] font-medium text-blue-900"
                        >
                          {activity.time ? `${activity.time} ${activity.title}` : activity.title}
                        </div>
                      ))}
                      {dayActivities.length > 2 && (
                        <div className="px-1 text-[11px] text-gray-500">+{dayActivities.length - 2} more</div>
                      )}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <section aria-label="Selected date activities">
        <h3 className="mb-2 text-sm font-semibold text-gray-600">
          Activities for {formatDate(selectedDate)}
        </h3>
        {selectedActivities.length === 0 ? (
          <p className="rounded border border-gray-200 bg-white p-4 text-sm text-gray-500">
            No activities scheduled for {formatDate(selectedDate)}.
          </p>
        ) : (
          <ul className="divide-y divide-gray-200 rounded border border-gray-200 bg-white">
            {selectedActivities.map((activity) => (
              <li key={activity.id} className="flex items-start justify-between gap-4 p-3">
                <div className="min-w-0">
                  <p className="font-medium">
                    {activity.time && <span className="mr-2 text-gray-500">{activity.time}</span>}
                    {activity.title}
                  </p>
                  {activity.location && <p className="text-sm text-gray-600">{activity.location}</p>}
                  {activity.notes && <p className="text-sm text-gray-500">{activity.notes}</p>}
                </div>
                {(onEdit || onDelete) && (
                  <div className="flex shrink-0 gap-3 text-sm">
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(activity)}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(activity)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
