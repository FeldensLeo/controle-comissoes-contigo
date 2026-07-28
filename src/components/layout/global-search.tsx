"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { actionSearch } from "@/lib/actions";
import type { GlobalSearchResult } from "@/types/database";
import { Input } from "@/components/ui/input";

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GlobalSearchResult[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handle = setTimeout(async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }
      const data = await actionSearch(query);
      setResults(data);
      setOpen(true);
    }, 250);
    return () => clearTimeout(handle);
  }, [query]);

  return (
    <div className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Pesquisar clientes, produtos, pedidos..."
        className="h-9 bg-muted/40 pl-8"
      />
      {open && results.length > 0 ? (
        <div className="absolute top-10 z-50 w-full overflow-hidden rounded-lg border bg-background shadow-lg">
          <ul className="max-h-72 overflow-auto py-1">
            {results.map((item) => (
              <li key={`${item.type}-${item.id}`}>
                <Link
                  href={item.href}
                  className="block px-3 py-2 hover:bg-muted"
                  onClick={() => {
                    setQuery("");
                    setOpen(false);
                  }}
                >
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.type} · {item.subtitle}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
