import { Skeleton } from "@/components/ui/skeleton";

export default function AuthLoading() {
  return (
    <div className="mx-auto w-full max-w-xl rounded-[2rem] border border-white/8 bg-white/4 p-8">
      <Skeleton className="h-8 w-56 rounded-full" />
      <Skeleton className="mt-4 h-4 w-full rounded-full" />
      <Skeleton className="mt-10 h-12 rounded-2xl" />
      <Skeleton className="mt-4 h-12 rounded-2xl" />
      <Skeleton className="mt-4 h-12 rounded-full" />
    </div>
  );
}
