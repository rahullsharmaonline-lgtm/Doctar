import { useEffect, useReducer, useRef } from "react";
import { fetchPostBySlug, fetchPosts, type WordPressPost } from "@/lib/wordpress";

type State = {
  post: WordPressPost | null;
  relatedPosts: WordPressPost[];
  loading: boolean;
  relatedLoading: boolean;
  error: string | null;
  missing: boolean;
};

type Action =
  | { type: "loading" }
  | { type: "success"; payload: WordPressPost }
  | { type: "relatedSuccess"; payload: WordPressPost[] }
  | { type: "missing" }
  | { type: "error"; payload: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "loading":
      return {
        post: null,
        relatedPosts: [],
        loading: true,
        relatedLoading: true,
        error: null,
        missing: false,
      };
    case "success":
      return {
        ...state,
        post: action.payload,
        loading: false,
        error: null,
        missing: false,
      };
    case "relatedSuccess":
      return {
        ...state,
        relatedPosts: action.payload,
        relatedLoading: false,
      };
    case "missing":
      return {
        post: null,
        relatedPosts: [],
        loading: false,
        relatedLoading: false,
        error: null,
        missing: true,
      };
    case "error":
      return {
        ...state,
        loading: false,
        relatedLoading: false,
        error: action.payload,
        missing: false,
      };
    default:
      return state;
  }
}

const initialState: State = {
  post: null,
  relatedPosts: [],
  loading: true,
  relatedLoading: true,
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

    fetchPostBySlug(slug, controller.signal)
      .then(async (post) => {
        if (controller.signal.aborted) return;

        if (!post) {
          dispatch({ type: "missing" });
          return;
        }

        dispatch({ type: "success", payload: post });

        const related = await fetchPosts({
          page: 1,
          perPage: 4,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          dispatch({
            type: "relatedSuccess",
            payload: related.posts.filter((item) => item.id !== post.id).slice(0, 3),
          });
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
