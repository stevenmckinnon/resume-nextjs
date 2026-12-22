import { Before } from "@/components/sections/before";
import { DayJob } from "@/components/sections/day-job";
import { Evenings } from "@/components/sections/evenings";
import { Hero } from "@/components/sections/hero";
import { Made } from "@/components/sections/made";
import { Things } from "@/components/sections/things";

/** The home page, top to bottom. Each section reads `DATA` itself. */
export default function Page() {
  return (
    <>
      <Hero />
      <DayJob />
      <Things />
      <Before />
      <Evenings />
      <Made />
    </>
  );
}
