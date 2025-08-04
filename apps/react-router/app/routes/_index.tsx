import type { Route } from "./+types/_index.js";

export async function loader({ request }: Route.LoaderArgs) {
  return null;
}
export default function Index({}: Route.ComponentProps) {
  return <div className="relative isolate overflow-hidden bg-white">Hello World!</div>;
}
