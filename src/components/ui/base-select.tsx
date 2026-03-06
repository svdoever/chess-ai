"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption = {
  label: string;
  value: string;
};

type BaseSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
};

export function BaseSelect({ value, onChange, options, placeholder = "Select" }: BaseSelectProps) {
  return (
    <Select.Root value={value} onValueChange={(next) => onChange(String(next))}>
      <Select.Trigger className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-sm">
        <Select.Value placeholder={placeholder} />
        <Select.Icon>
          <ChevronDown className="h-4 w-4 text-slate-500" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className="z-50">
          <Select.Popup className="min-w-40 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
            <Select.List>
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  className="flex cursor-pointer items-center justify-between rounded px-2 py-1.5 text-sm text-slate-800 data-[highlighted]:bg-slate-100"
                >
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check className="h-4 w-4" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
