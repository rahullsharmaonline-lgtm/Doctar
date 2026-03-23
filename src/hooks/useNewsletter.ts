import { useState } from "react";

const API_URL =
  "http://localhost:10004/wp-json/custom-newsletter/v1/subscribe";

type State = "idle" | "loading" | "success" | "error";

export function useNewsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();

    if (!email) return;

    setState("loading");
    setMessage("");

    try {
      // Send as URLSearchParams so WordPress REST API reliably parses the body
      // regardless of whether the server has been configured for JSON decoding.
      const body = new URLSearchParams({ email });

      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });

      const data: { status: string; message: string } = await res.json();

      if (res.ok) {
        setState("success");
        setMessage(data.message || "Subscribed successfully!");
        setEmail("");
      } else {
        setState("error");
        setMessage(data.message || "Something went wrong. Please try again.");
      }
    } catch {
      setState("error");
      setMessage("Could not connect. Please try again later.");
    }
  }

  return { email, setEmail, state, message, subscribe };
}
