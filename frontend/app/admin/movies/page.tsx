"use client";

import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { AdminProtected } from "@/components/protected";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/auth-provider";
import { api } from "@/lib/api";
import type { Movie } from "@/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const emptyMovie: Partial<Movie> = {
  title: "",
  description: "",
  genre: "",
  durationMinutes: undefined,
  rating: undefined,
  posterUrl: "",
};

export default function AdminMoviesPage() {
  const { session } = useAuth();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [form, setForm] = useState<Partial<Movie>>(emptyMovie);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadMovies() {
    setLoading(true);
    try {
      setMovies(await api.movies());
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load movies");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMovies();
  }, []);

  function startEdit(movie: Movie) {
    setEditingId(movie.id);
    setForm(movie);
    setSheetOpen(true);
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyMovie);
    setSheetOpen(false);
  }

  async function saveMovie(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !form.title?.trim()) return;
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        await api.updateMovie(session.token, editingId, form);
      } else {
        await api.createMovie(session.token, form);
      }
      resetForm();
      await loadMovies();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save movie");
    } finally {
      setSaving(false);
    }
  }

  async function removeMovie(movie: Movie) {
    if (!session || !window.confirm(`Delete ${movie.title}?`)) return;
    setError("");
    try {
      await api.deleteMovie(session.token, movie.id);
      await loadMovies();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete movie");
    }
  }

  return (
    <AdminProtected>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">Programme</p>
            <h1 className="mt-2 text-4xl font-black tracking-[-0.05em]">Movies</h1>
          </div>
          <Button onClick={() => { setEditingId(null); setForm(emptyMovie); setSheetOpen(true); }}><Plus className="size-4" />Add movie</Button>
        </div>
        {error && <Alert className="mb-5">{error}</Alert>}
        <Card>
            <CardHeader><CardTitle>Programme list</CardTitle></CardHeader>
            <CardContent className="overflow-x-auto p-0">
              {loading ? <div className="space-y-3 p-5"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div> : movies.length === 0 ? <p className="p-5 text-sm text-black/60">No movies yet. Add the first film to start scheduling.</p> : <table className="w-full min-w-[38rem] text-left text-sm"><thead className="border-y border-black/10 bg-black/[.03] font-mono text-[10px] uppercase tracking-wider text-black/55"><tr><th className="px-5 py-3">Title</th><th className="px-5 py-3">Genre</th><th className="px-5 py-3">Length</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody>{movies.map(movie => <tr key={movie.id} className="border-b border-black/10 last:border-0"><td className="px-5 py-4 font-semibold">{movie.title}</td><td className="px-5 py-4 text-black/60">{movie.genre || "—"}</td><td className="px-5 py-4 text-black/60">{movie.durationMinutes ? `${movie.durationMinutes} min` : "—"}</td><td className="px-5 py-4"><div className="flex justify-end gap-2"><Button variant="outline" size="sm" onClick={() => startEdit(movie)}><Pencil className="size-3.5" />Edit</Button><Button variant="destructive" size="sm" onClick={() => removeMovie(movie)}><Trash2 className="size-3.5" />Delete</Button></div></td></tr>)}</tbody></table>}
            </CardContent>
        </Card>
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="right" className="overflow-y-auto">
            <SheetHeader>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent)]">Programme</p>
              <SheetTitle>{editingId ? "Edit movie" : "Add movie"}</SheetTitle>
              <SheetDescription>{editingId ? "Update the details shown to customers." : "Add a film before scheduling its showtimes."}</SheetDescription>
            </SheetHeader>
            <form id="movie-form" className="flex flex-1 flex-col gap-5" onSubmit={saveMovie}>
              <div className="space-y-2"><Label htmlFor="movie-title">Title</Label><Input id="movie-title" value={form.title ?? ""} onChange={event => setForm({ ...form, title: event.target.value })} required /></div>
              <div className="space-y-2"><Label htmlFor="movie-genre">Genre</Label><Input id="movie-genre" value={form.genre ?? ""} onChange={event => setForm({ ...form, genre: event.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3"><div className="space-y-2"><Label htmlFor="movie-duration">Minutes</Label><Input id="movie-duration" type="number" min="1" value={form.durationMinutes ?? ""} onChange={event => setForm({ ...form, durationMinutes: event.target.value ? Number(event.target.value) : undefined })} /></div><div className="space-y-2"><Label htmlFor="movie-rating">Rating</Label><Input id="movie-rating" type="number" min="0" max="10" step="0.1" value={form.rating ?? ""} onChange={event => setForm({ ...form, rating: event.target.value ? Number(event.target.value) : undefined })} /></div></div>
              <div className="space-y-2"><Label htmlFor="movie-poster">Poster URL</Label><Input id="movie-poster" type="url" value={form.posterUrl ?? ""} onChange={event => setForm({ ...form, posterUrl: event.target.value })} /></div>
              <div className="space-y-2"><Label htmlFor="movie-description">Description</Label><textarea id="movie-description" className="min-h-32 w-full rounded-md border border-black/20 p-3 text-sm outline-none focus:border-black focus:ring-2 focus:ring-[var(--accent)]" value={form.description ?? ""} onChange={event => setForm({ ...form, description: event.target.value })} /></div>
              <SheetFooter><Button type="submit" className="w-full" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Create movie"}</Button></SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </main>
    </AdminProtected>
  );
}
