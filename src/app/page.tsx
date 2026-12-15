import { Before } from "@/components/sections/before";
import { DayJob } from "@/components/sections/day-job";
import { Evenings } from "@/components/sections/evenings";
import { Hero } from "@/components/sections/hero";
import { Made } from "@/components/sections/made";
import { Things } from "@/components/sections/things";

/**
 * The home page, top to bottom. Each section reads `DATA` itself. A flex
 * column, so that at night the Evenings section can be ordered up to just
 * under the hero by CSS, with no second render for the other scene.
 */
export default function Page() {
  return (
    <div className="flex flex-col text-lg/[1.55]">
      <Hero />
      <DayJob />
      <Things />
      <Before />
      <Evenings />
      <Made />
    </div>
  );
}
