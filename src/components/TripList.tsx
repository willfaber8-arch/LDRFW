"use client";

import { useEffect, useState } from "react";

type TripItem = {
  id: string;
  title: string;
  category: "packing" | "itinerary" | "booking" | "note";
  isDone: boolean;
  createdBy: { name: string; accentColor: string };
};

const CATEGORY_LABELS: Record<TripItem["category"], string> = {
  packing: "Packing",
  itinerary: "Itinerary",
  booking: "Bookings",
  note: "Notes",
};

const CATEGORY_ORDER: TripItem["category"][] = ["booking", "itinerary", "packing", "note"];

export default function TripList() {
  const [items, setItems] = useState<TripItem[] | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TripItem["category"]>("note");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    const res = await fetch("/api/trip");
    if (res.ok) setItems((await res.json()).items);
  }

  useEffect(() => {
    load();
  }, []);

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    await fetch("/api/trip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category }),
    });
    setTitle("");
    setSubmitting(false);
    await load();
  }

  async function toggle(item: TripItem) {
    setItems((prev) => prev?.map((i) => (i.id === item.id ? { ...i, isDone: !i.isDone } : i)) ?? null);
    await fetch(`/api/trip/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDone: !item.isDone }),
    });
    await load();
  }

  async function remove(item: TripItem) {
    setItems((prev) => prev?.filter((i) => i.id !== item.id) ?? null);
    await fetch(`/api/trip/${item.id}`, { method: "DELETE" });
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={addItem} className="card flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label" htmlFor="trip-title">
            Add something to the list
          </label>
          <input
            id="trip-title"
            className="input"
            placeholder="e.g. Book flights, pack the good camera…"
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="trip-category">
            Category
          </label>
          <select
            id="trip-category"
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value as TripItem["category"])}
          >
            {CATEGORY_ORDER.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
        <button className="btn-primary" type="submit" disabled={submitting || !title.trim()}>
          Add
        </button>
      </form>

      {items === null ? (
        <div className="card h-32 animate-pulse px-6 py-6" />
      ) : items.length === 0 ? (
        <div className="card px-6 py-10 text-center text-sm text-ink-soft">
          Nothing on the list yet — add flights to book, things to pack, or places to go.
        </div>
      ) : (
        CATEGORY_ORDER.map((cat) => {
          const catItems = items.filter((i) => i.category === cat);
          if (catItems.length === 0) return null;
          return (
            <div key={cat} className="card px-5 py-4">
              <h3 className="font-serif text-base text-ink">{CATEGORY_LABELS[cat]}</h3>
              <ul className="mt-2 flex flex-col gap-1.5">
                {catItems.map((item) => (
                  <li key={item.id} className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 hover:bg-amber-50/60">
                    <input
                      type="checkbox"
                      checked={item.isDone}
                      onChange={() => toggle(item)}
                      className="h-4 w-4 rounded border-amber-300 text-ember-500 focus:ring-ember-300"
                    />
                    <span className={`flex-1 text-sm ${item.isDone ? "text-ink-soft/60 line-through" : "text-ink"}`}>
                      {item.title}
                    </span>
                    <button
                      onClick={() => remove(item)}
                      type="button"
                      className="text-xs text-ink-soft/60 hover:text-ember-600"
                    >
                      remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })
      )}
    </div>
  );
}
