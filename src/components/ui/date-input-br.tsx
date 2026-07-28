"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { brDateToIso, isoToBrDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DateInputBrProps {
  id?: string;
  name?: string;
  value: string; // ISO yyyy-mm-dd
  onChange: (isoDate: string) => void;
  required?: boolean;
  className?: string;
  disabled?: boolean;
}

/** Campo de data no formato brasileiro dd/mm/aaaa */
export function DateInputBr({
  id,
  name,
  value,
  onChange,
  required,
  className,
  disabled,
}: DateInputBrProps) {
  const [text, setText] = useState(isoToBrDate(value));

  useEffect(() => {
    setText(isoToBrDate(value));
  }, [value]);

  function applyMask(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  }

  return (
    <>
      <Input
        id={id}
        inputMode="numeric"
        placeholder="dd/mm/aaaa"
        value={text}
        disabled={disabled}
        required={required}
        className={cn(className)}
        onChange={(e) => {
          const masked = applyMask(e.target.value);
          setText(masked);
          const iso = brDateToIso(masked);
          if (iso) onChange(iso);
        }}
        onBlur={() => {
          const iso = brDateToIso(text);
          if (iso) {
            onChange(iso);
            setText(isoToBrDate(iso));
          } else if (value) {
            setText(isoToBrDate(value));
          }
        }}
      />
      {name ? <input type="hidden" name={name} value={value} /> : null}
    </>
  );
}
