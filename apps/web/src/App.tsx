import { useEffect, useState, type SubmitEvent } from "react";
import type { Entry, NewEntry } from "@starter/shared";

const endpoint = "/api/entries";
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function App() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) throw new Error();
        const data: Entry[] = await response.json();
        if (!controller.signal.aborted) setEntries(data);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name") ?? "").trim();
    const entry: NewEntry = { name, message: message.trim() };
    if (!name || !entry.message) {
      setError("Enter a name and a message.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
      if (!response.ok) throw new Error();
      const posted: Entry = await response.json();
      setEntries((previous) => [posted, ...previous].slice(0, 20));
      form.reset();
      setMessage("");
    } catch {
      setError("Couldn’t post your note. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main>
      <header>
        <div>
          <span className="label">Fullstack starter</span>
          <h1>Guestbook</h1>
          <p>Leave a note for the next visitor.</p>
        </div>
        <img alt="" width="95" src="/stamp.svg" />
      </header>
      <form onSubmit={submit}>
        <label htmlFor="name">Your name</label>
        <input id="name" name="name" required maxLength={40} placeholder="Ada" disabled={sending} />
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          maxLength={280}
          rows={3}
          placeholder="Write a little something…"
          disabled={sending}
        />
        <footer>
          <small>{message.length} / 280</small>
          <button disabled={loading || sending || failed}>
            {sending ? "Posting…" : "Post note"} <span aria-hidden="true">↗</span>
          </button>
        </footer>
        {error && <p role="alert">{error}</p>}
      </form>
      <section aria-live="polite">
        <h2 className="label">Latest notes</h2>
        {loading ? (
          <p>Loading notes…</p>
        ) : failed ? (
          <p>
            Couldn’t load notes.{" "}
            <button
              onClick={() => {
                setFailed(false);
                setLoading(true);
                setAttempt((n) => n + 1);
              }}
            >
              Retry
            </button>
          </p>
        ) : entries.length === 0 ? (
          <p>No notes yet. Be the first to sign!</p>
        ) : (
          entries.map((entry) => (
            <article key={entry.id}>
              <strong>{entry.name}</strong>
              <time dateTime={entry.createdAt}>{dateFormat.format(new Date(entry.createdAt))}</time>
              <p>{entry.message}</p>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
