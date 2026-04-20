import { SkeletonLoader } from "@/components/SkeletonLoader";

export default function Loading() {
  return (
    <main className="container-page py-8">
      <SkeletonLoader className="h-10 w-48" />
      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <SkeletonLoader key={item} className="h-80" />
        ))}
      </div>
    </main>
  );
}
