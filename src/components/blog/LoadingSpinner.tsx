import Loader from "@/components/common/Loader";

export default function LoadingSpinner({ label = "Loading..." }: { label?: string }) {
  return <Loader label={label} />;
}
