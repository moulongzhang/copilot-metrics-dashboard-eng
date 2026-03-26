"use client";

interface DateRangePickerProps {
  value: string;
  onChange: (value: string) => void;
  mode: "day" | "range";
}

export default function DateRangePicker({ value, onChange, mode }: DateRangePickerProps) {
  return (
    <div className="flex items-center gap-2">
      {mode === "day" ? (
        <input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      ) : (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="28d">Last 28 days</option>
          <option value="custom">Specific day</option>
        </select>
      )}
    </div>
  );
}
