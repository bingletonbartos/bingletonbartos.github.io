import { createFileRoute } from "@tanstack/react-router";
import PlayScreen from "@/components/game/PlayScreen";
import { usePageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/play")({
  component: PlayRoute,
});

function PlayRoute() {
  usePageMeta({
    title: "Play — AYOWOKI",
    description: "Find three keys, stay quiet, and escape the hotel before Ayowoki finds you.",
  });
  return <PlayScreen />;
}
