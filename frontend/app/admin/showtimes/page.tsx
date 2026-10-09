"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminProtected } from "@/components/protected";
import { useAuth } from "@/components/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { api } from "@/lib/api";
import { formatCinemaDateTime } from "@/lib/date";
import type { Movie, Showtime } from "@/types";

function inputDate(value?: string) {
  return value ? value.slice(0, 16) : "";
}

export default function AdminShowtimesPage() {
  const { session } = useAuth();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [movieId, setMovieId] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [movieList, showtimeList] = await Promise.all([api.movies(), api.showtimes()]);
      setMovies(movieList);
      setShowtimes(showtimeList.sort((a, b) => a.startTime.localeCompare(b.startTime)));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load showtimes");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  function resetForm() {
    setEditingId(null);
    setMovieId("");
    setStartTime("");
    setEndTime("");
    setSheetOpen(false);
  }

  function startEdit(showtime: Showtime) {
    setEditingId(showtime.id);
    setMovieId(String(showtime.movie.id));
    setStartTime(inputDate(showtime.startTime));
    setEndTime(inputDate(showtime.endTime));
    setSheetOpen(true);
  }

  async function saveShowtime(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !movieId || !startTime || !endTime) return;
    setSaving(true);
    setError("");
    const payload = {
      movie: { id: Number(movieId) } as Movie,
      startTime,
      endTime,
    };
    try {
      if (editingId) await api.updateShowtime(session.token, editingId, payload);
      else await api.createShowtime(session.token, payload);
      resetForm();
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save showtime");
    } finally {
      setSaving(false);
    }
  }

  async function removeShowtime(showtime: Showtime) {
    if (!session || !window.confirm(`Delete the ${formatCinemaDateTime(showtime.startTime)} showtime?`)) return;
    setError("");
    try {
      await api.deleteShowtime(session.token, showtime.id);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete showtime");
    }
  }

  return (
    <AdminProtected>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">Programme</p><h1 className="mt-2 text-4xl font-black tracking-[-0.05em]">Showtimes</h1></div><Button onClick={() => { resetForm(); setSheetOpen(true); }}><Plus className="size-4" />Add showtime</Button></div>
        {error && <Alert className="mb-5">{error}</Alert>}
        <Card><CardHeader><CardTitle>Scheduled showtimes</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0">{loading ? <div className="space-y-3 p-5"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div> : showtimes.length === 0 ? <p className="p-5 text-sm text-black/60">No showtimes scheduled yet.</p> : <table className="w-full min-w-[48rem] text-left text-sm"><thead className="border-y border-black/10 bg-black/[.03] font-mono text-[10px] uppercase tracking-wider text-black/55"><tr><th className="px-5 py-3">Movie</th><th className="px-5 py-3">Starts</th><th className="px-5 py-3">Ends</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{showtimes.map(showtime => <tr key={showtime.id} className="border-b border-black/10 last:border-0"><td className="px-5 py-4 font-semibold">{showtime.movie.title}</td><td className="px-5 py-4 text-black/60">{formatCinemaDateTime(showtime.startTime)}</td><td className="px-5 py-4 text-black/60">{formatCinemaDateTime(showtime.endTime)}</td><td className="px-5 py-4"><div className="flex justify-end gap-2"><Link href={`/admin/showtimes/${showtime.id}`} className="inline-flex h-8 items-center gap-2 rounded-md border border-black/20 px-3 text-xs font-semibold hover:border-black"><ArrowRight className="size-3.5" />Room</Link><Button variant="outline" size="sm" onClick={() => startEdit(showtime)}><Pencil className="size-3.5" />Edit</Button><Button variant="destructive" size="sm" onClick={() => removeShowtime(showtime)}><Trash2 className="size-3.5" />Delete</Button></div></td></tr>)}</tbody></table>}</CardContent></Card>
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="right" className="overflow-y-auto">
            <SheetHeader>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">Programme</p>
              <SheetTitle>{editingId ? "Edit showtime" : "Add showtime"}</SheetTitle>
              <SheetDescription>{editingId ? "Update the screening schedule." : "Choose a movie and set its screening window."}</SheetDescription>
            </SheetHeader>
            <form className="flex flex-1 flex-col gap-5" onSubmit={saveShowtime}>
              <div className="space-y-2"><Label htmlFor="showtime-movie">Movie</Label><select id="showtime-movie" className="h-11 w-full rounded-md border border-black/20 bg-white px-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-[var(--accent)]" value={movieId} onChange={event => setMovieId(event.target.value)} required><option value="">Choose a movie</option>{movies.map(movie => <option key={movie.id} value={movie.id}>{movie.title}</option>)}</select></div>
              <div className="space-y-2"><Label htmlFor="showtime-start">Starts</Label><Input id="showtime-start" type="datetime-local" value={startTime} onChange={event => setStartTime(event.target.value)} required /></div>
              <div className="space-y-2"><Label htmlFor="showtime-end">Ends</Label><Input id="showtime-end" type="datetime-local" value={endTime} onChange={event => setEndTime(event.target.value)} required /></div>
              <SheetFooter><Button type="submit" className="w-full" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Create showtime"}</Button></SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </main>
    </AdminProtected>
  );
}
