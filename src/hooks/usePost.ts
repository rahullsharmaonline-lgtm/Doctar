import { useEffect, useReducer, useRef } from "react";
import { fetchPostBySlug, type WordPressPost } from "@/lib/wordpress";

type State = {
  post: WordPressPost | null;
  loading: boolean;
  error: string | null;
  missing: boolean;
};

type Action =
  | { type: "loading" }
  | { type: "success"; payload: WordPressPost }
  | { type: "missing" }
  | { type: "error"; payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return { ...state, loading: true, error: null, missing: false };
    case "success":
      return { post: action.payload, loading: false, error: null, missing: false };
    case "missing":
      return { post: null, loading: false, error: null, missing: true };
    case "error":
      return { ...state, loading: false, error: action.payload, missing: false };
  }
}

const initialState: State = {
  post: null,
  loading: true,
  error: null,
  missing: false,
};

export function usePost(slug: string | undefined) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!slug) {
      dispatch({ type: "missing" });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    dispatch({ type: "loading" });

    fetchPostBySlug(slug)
      .then((post) => {
        if (!controller.signal.aborted) {
          if (post) {
            dispatch({ type: "success", payload: post });
          } else {
            dispatch({ type: "missing" });
          }
        }
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          dispatch({
            type: "error",
            payload: err instanceof Error ? err.message : "Failed to load post.",
          });
        }
      });

    return () => controller.abort();
  }, [slug]);

  return state;
}
