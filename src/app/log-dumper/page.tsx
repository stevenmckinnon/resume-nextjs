import type { Metadata } from "next";
import { LogDumperDemo } from "./demo";

export const metadata: Metadata = {
  title: "Log Dumper",
  description:
    "A TypeScript logging library for React, running live: actions, errors, a crash, the DevTools panel and the JSON download.",
};

/** The Log Dumper library, running. The metadata is why this file is not the client part. */
export default function LogDumperPage() {
  return <LogDumperDemo />;
}
