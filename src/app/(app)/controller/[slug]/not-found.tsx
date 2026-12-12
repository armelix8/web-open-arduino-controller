import Link from "next/link";

export default function ControllerNotFound() {
  return (
    <div className="space-y-4">
      <h1 className="page-title text-3xl text-white">Controller not found</h1>
      <p className="text-slate-400">
        That controller does not exist. Pick one from the list.
      </p>
      <Link href="/controller" className="text-amber-300 underline">
        Back to controllers
      </Link>
    </div>
  );
}
