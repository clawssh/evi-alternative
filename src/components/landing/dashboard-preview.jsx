import { CalendarCheck, Check, Clock3, Inbox, Search } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card.jsx";

const queue = [
  { icon: Inbox, label: "Messages triaged", value: "24" },
  { icon: CalendarCheck, label: "Tasks scheduled", value: "8" },
  { icon: Search, label: "Context found", value: "13" },
];

export function DashboardPreview() {
  return (
    <Card className="surface overflow-hidden border bg-white">
      <CardContent className="p-0">
        <div className="border-b bg-slate-950 px-5 py-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">Today</p>
              <p className="text-xl font-semibold">Assistant queue</p>
            </div>
            <div className="rounded-md bg-white/10 px-3 py-1 text-sm">Live</div>
          </div>
        </div>
        <div className="grid gap-4 p-5">
          {queue.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center justify-between rounded-lg border bg-slate-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-primary shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-medium">{label}</span>
              </div>
              <span className="text-2xl font-semibold">{value}</span>
            </div>
          ))}
          <div className="rounded-lg border border-teal-100 bg-teal-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-medium text-teal-950">Next action</p>
              <Clock3 className="h-4 w-4 text-primary" />
            </div>
            <p className="text-sm leading-6 text-teal-900">
              Send project summary to Maya and schedule the client review.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border bg-white p-3 text-sm text-muted-foreground">
            <Check className="h-4 w-4 text-primary" />
            Memory updated from recent conversations
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
