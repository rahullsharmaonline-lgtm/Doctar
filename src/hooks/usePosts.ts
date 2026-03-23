import { useEffect, useReducer, useRef } from "react";
import { fetchPosts, type WordPressPost, type WordPressPostsResponse } from "@/lib/wordpress";

type State = {
  posts: WordPressPost[];
  total: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
};

type Action =
  | { type: "loading" }
  | { type: "success"; payload: WordPressPostsResponse }
  | { type: "error"; payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return { ...state, loading: true, error: null };
    case "success":
      return {
        posts: action.payload.posts,
        total: action.payload.total,
        totalPages: action.payload.totalPages,
        loading: false,
        error: null,
      };
    case "error":
      return { ...state, loading: false, error: action.payload };
  }
}

const initialState: State = {
  posts: [],
  total: 0,
  totalPages: 1,
  loading: true,
  error: null,
};

export function usePosts(page = 1, perPage = 12) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    dispatch({ type: "loading" });

    fetchPosts(page, perPage)
      .then((data) => {
        if (!controller.signal.aborted) {
          dispatch({ type: "success", payload: data });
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
  }, [page, perPage]);

  return state;
}
