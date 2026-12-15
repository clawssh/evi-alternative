import { Icon } from "@iconify/react";

import { BrandMark } from "@/components/brand-mark.jsx";

const queue = [
  { icon: "ri:inbox-2-fill", label: "Inbox", value: "$24" },
  { icon: "ri:calendar-check-fill", label: "Tasks", value: "$8" },
  { icon: "ri:search-2-fill", label: "Context", value: "$13" },
];

export function DashboardPreview() {
  return (
    <div className="gloss-panel mx-auto grid min-h-[25rem] max-w-4xl grid-cols-[8.2rem_1fr] text-left sm:grid-cols-[11rem_1fr]">
      <aside className="relative z-10 border-r border-white/60 bg-black/34 px-3 py-4 text-white backdrop-blur-2xl sm:px-4">
        <div className="mb-5 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black">
            <Icon icon="ri:robot-2-fill" className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">Evi</p>
            <p className="truncate text-[10px] text-white/58">Local workspace</p>
          </div>
        </div>
        <div className="mb-4 rounded-md bg-white/14 px-2.5 py-2 text-[10px] uppercase text-white/62">Search</div>
        <nav className="space-y-1 text-xs">
          {["Dashboard", "Inbox", "Actions", "Memory", "Proxy"].map((item, index) => (
            <div key={item} className="flex items-center justify-between rounded-md px-2.5 py-2 text-white/76 first:bg-white/18 first:text-white">
              <span>{item}</span>
              {index === 0 ? <span className="rounded-full bg-white/20 px-1.5 text-[10px]">2</span> : null}
            </div>
          ))}
        </nav>
      </aside>

      <div className="relative z-10 p-4 sm:p-5">
        <div className="mb-6 flex items-center justify-between gap-3">
          <BrandMark className="scale-90 origin-left" showName={false} />
          <div className="flex items-center gap-2 text-[10px] sm:text-xs">
            <span className="rounded-full bg-black px-3 py-1.5 text-white">Timeframe</span>
            <span className="rounded-full border border-black/8 bg-white/74 px-3 py-1.5">Oct 1 - Nov 30, 2026</span>
            <span className="hidden rounded-full border border-black/8 bg-white/74 px-3 py-1.5 sm:inline-flex">Sat, 18 June</span>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] uppercase text-black/42">
            <Icon icon="ri:shield-check-fill" className="h-3.5 w-3.5" />
            Capital under control
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <h2 className="text-4xl font-semibold tracking-normal sm:text-5xl">$ 345,398.34</h2>
            <span className="mb-1 rounded-full bg-[#dfe8d8] px-2 py-1 text-xs font-semibold text-[#5a724f]">+8.91</span>
            <span className="mb-1 rounded-full bg-black/8 px-2 py-1 text-xs text-black/52">$284,384.00</span>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {queue.map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-lg border border-black/6 bg-white/68 p-3 shadow-sm shadow-black/5">
              <div className="mb-2 flex items-center gap-2 text-xs text-black/52">
                <Icon icon={Icon} className="h-4 w-4 text-black" />
                {label}
              </div>
              <p className="text-lg font-semibold">{value},300</p>
            </div>
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-lg border border-black/6 bg-white/62 p-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-black/48">
              <Icon icon="ri:time-fill" className="h-4 w-4 text-black" />
              24h delta +2.48%
            </div>
            <div className="flex items-center gap-2 text-[10px] text-black/42">
              <span>H</span>
              <span>D</span>
              <span>W</span>
              <span>M</span>
              <span>All</span>
            </div>
          </div>
          <div className="flex h-24 items-end gap-[3px] border-b border-black/8">
            {Array.from({ length: 72 }).map((_, index) => (
              <span
                className="w-full bg-black/18"
                key={index}
                style={{ height: `${28 + ((index * 17) % 58)}%` }}
              />
            ))}
          </div>
          <div className="grid grid-cols-3 pt-3 text-[10px] text-black/42">
            <span>Monday, Dec 1</span>
            <span className="text-center">Wednesday, Dec 3</span>
            <span className="text-right">Friday, Dec 5</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-white drop-shadow">
          <Icon icon="ri:checkbox-blank-circle-fill" className="h-2 w-2" />
          Scroll to explore
          <Icon icon="ri:arrow-down-s-fill" className="h-3.5 w-3.5" />
        </div>
      </div>
    </div>
  );
}
