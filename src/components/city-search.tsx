"use client";

import { Loader2, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CitySuggestion } from "@/lib/types";
import { cn } from "@/lib/utils";

type CitySearchProps = {
  onSearch: (city: CitySuggestion | string) => void;
  onClear: () => void;
  disabled?: boolean;
};

export function CitySearch({ onSearch, onClear, disabled }: CitySearchProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useMemo(
    () => `city-suggestions-${Math.random().toString(36).slice(2, 10)}`,
    [],
  );

  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed || trimmed.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("Could not fetch city suggestions.");
        }

        const data = (await res.json()) as CitySuggestion[];
        setSuggestions(data);
        setIsOpen(data.length > 0);
        setActiveIndex(data.length > 0 ? 0 : -1);
      } catch {
        setSuggestions([]);
        setIsOpen(false);
        setActiveIndex(-1);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  function formatCity(city: CitySuggestion) {
    return `${city.name}${city.state ? `, ${city.state}` : ""}, ${city.country}`;
  }

  function selectSuggestion(suggestion: CitySuggestion) {
    setQuery(formatCity(suggestion));
    setSuggestions([]);
    setIsOpen(false);
    setActiveIndex(-1);
    onSearch(suggestion);
  }

  function handleSubmit() {
    if (!query.trim()) {
      return;
    }

    if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      selectSuggestion(suggestions[activeIndex]);
      return;
    }

    setIsOpen(false);
    onSearch(query.trim());
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && event.key === "Enter") {
      event.preventDefault();
      handleSubmit();
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setIsOpen(true);
        setActiveIndex((prev) =>
          suggestions.length === 0 ? -1 : (prev + 1 + suggestions.length) % suggestions.length,
        );
        break;
      case "ArrowUp":
        event.preventDefault();
        setIsOpen(true);
        setActiveIndex((prev) =>
          suggestions.length === 0 ? -1 : (prev - 1 + suggestions.length) % suggestions.length,
        );
        break;
      case "Escape":
        setIsOpen(false);
        setActiveIndex(-1);
        break;
      case "Enter":
        event.preventDefault();
        handleSubmit();
        break;
      default:
        break;
    }
  }

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
          <Input
            ref={inputRef}
            value={query}
            disabled={disabled}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsOpen(suggestions.length > 0)}
            placeholder="Search city"
            className="pl-8 pr-8"
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listId}
            aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
            aria-autocomplete="list"
          />
          {loading ? (
            <Loader2 className="absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin opacity-70" />
          ) : null}
        </div>
        <Button variant="secondary" size="sm" onClick={handleSubmit} disabled={disabled || !query.trim()}>
          Go
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setQuery("");
            setSuggestions([]);
            setIsOpen(false);
            setActiveIndex(-1);
            onClear();
            inputRef.current?.focus();
          }}
          aria-label="Clear city"
          disabled={disabled}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {isOpen && suggestions.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-40 mt-1 max-h-56 w-full overflow-auto rounded-md border border-white/20 bg-slate-50/95 p-1 text-sm shadow-lg backdrop-blur dark:bg-slate-900/95"
        >
          {suggestions.map((city, index) => (
            <li
              id={`${listId}-${index}`}
              key={`${city.name}-${city.lat}-${city.lon}`}
              role="option"
              aria-selected={activeIndex === index}
              className={cn(
                "cursor-pointer rounded px-2 py-1.5",
                activeIndex === index ? "bg-blue-500/20" : "hover:bg-white/20",
              )}
              onMouseDown={(event) => {
                event.preventDefault();
                selectSuggestion(city);
              }}
              onMouseEnter={() => setActiveIndex(index)}
            >
              {formatCity(city)}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
