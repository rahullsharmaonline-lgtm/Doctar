import { useEffect, useReducer, useRef } from "react";
import { fetchPosts, type WordPressPost } from "@/lib/wordpress";

// Fetches posts from the WordPress CMS for the homepage.
// Returns:
//   featured  - the most recent post (used in the hero)
//   recent    - the next 6 posts (used in the articles grid)

type State = {
  featured: WordPressPost | null;
  recent: WordPressPost[];
  loading: boolean;
  error: string | null;
};

type Action =
  | { type: "loading" }
  | { type: "success"; payload: WordPressPost[] }
  | { type: "error"; payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return { ...state, loading: true, error: null };
    case "success":
      return {
        featured: action.payload[0] ?? null,
        recent: action.payload.slice(1),
        loading: false,
        error: null,
      };
    case "error":
      return { ...state, loading: false, error: action.payload };
  }
}

const initialState: State = {
  featured: null,
  recent: [],
  loading: true,
  error: null,
};

export function useHomePosts() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    dispatch({ type: "loading" });

    fetchPosts(1, 7)
      .then(({ posts }) => {
        if (!controller.signal.aborted) {
          dispatch({ type: "success", payload: posts });
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          dispatch({
            type: "error",
            payload: err instanceof Error ? err.message : "Failed to load posts.",
          });
        }
      });

    return () => controller.abort();
  }, []);

  return state;
}
