import { useEffect, useReducer, useRef } from "react";
import { fetchPosts, type WordPressPost } from "@/lib/wordpress";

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
    default:
      return state;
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

    fetchPosts({
      page: 1,
      perPage: 7,
      signal: controller.signal,
    })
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
