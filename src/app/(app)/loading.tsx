import { Panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";

export default function AppLoading() {
  return (
    <div className="space-y-6">
      <Panel elevated className="rounded-[2rem] p-6">
        <Skeleton className="h-8 w-48 rounded-full" />
        <Skeleton className="mt-4 h-4 w-full max-w-2xl rounded-full" />
        <Skeleton className="mt-8 h-[360px] rounded-[1.8rem]" />
      </Panel>
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
        <Skeleton className="h-40 rounded-[1.8rem]" />
        <Skeleton className="h-40 rounded-[1.8rem]" />
        <Skeleton className="h-40 rounded-[1.8rem]" />
        <Skeleton className="h-40 rounded-[1.8rem]" />
      </div>
    </div>
  );
}
