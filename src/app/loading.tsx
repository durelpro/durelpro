import { ZapataLoader } from "@/components/ui/Loader";

export default function GlobalLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <ZapataLoader />
    </div>
  );
}
