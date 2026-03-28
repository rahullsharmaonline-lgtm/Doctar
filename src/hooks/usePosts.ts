import { useEffect, useReducer, useRef } from "react";
import { fetchPosts, type FetchPostsOptions, type WordPressPost, type WordPressPostsResponse } from "@/lib/wordpress";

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
    default:
      return state;
  }
}

const initialState: State = {
  posts: [],
  total: 0,
  totalPages: 1,
  loading: true,
  error: null,
};

export function usePosts(pageOrOptions: number | FetchPostsOptions = 1, perPage = 12) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const abortRef = useRef<AbortController | null>(null);

  const options: FetchPostsOptions =
    typeof pageOrOptions === "number"
      ? { page: pageOrOptions, perPage }
      : { page: 1, perPage: 12, ...pageOrOptions };

  const page = options.page;
  const pageSize = options.perPage;
  const search = options.search || "";
  const categoriesKey = (options.categories || []).join(",");

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const categories = categoriesKey
      ? categoriesKey.split(",").map((categoryId) => Number(categoryId)).filter(Boolean)
      : [];

    dispatch({ type: "loading" });

    fetchPosts({
      page,
      perPage: pageSize,
      search,
      categories,
      signal: controller.signal,
    })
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
  }, [page, pageSize, search, categoriesKey]);

  return state;
}
