import { CalendarClock, CheckCircle2, Clock3, MessageSquareText, Search } from "lucide-react";

import { ProxySettingsCard } from "@/components/dashboard/proxy-settings-card.jsx";
import { QuickCaptureForm } from "@/components/dashboard/quick-capture-form.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";

const statIcons = {
  messages: MessageSquareText,
  tasks: CalendarClock,
  context: Search,
};

export function DashboardOverview({ dashboard }) {
  return (
    <div className="grid gap-6">
      <section className="gloss-panel p-5 sm:p-6">
        <div className="relative z-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <Badge variant="secondary" className="mb-3 border border-white/80 bg-white/72 backdrop-blur">
              <Clock3 className="h-3.5 w-3.5 text-accent" />
              Morning brief
            </Badge>
            <h2 className="text-3xl font-semibold tracking-normal">
              You have {dashboard.brief.priorityCount} priority actions.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Evi grouped your local conversations, reminders, and saved context from the SQLite workspace.
            </p>
          </div>
          <div className="rounded-full border border-white/80 bg-white/72 px-4 py-3 text-sm shadow-sm shadow-black/5 backdrop-blur">
            <p className="font-medium">Next sync</p>
            <p className="text-muted-foreground">{dashboard.brief.nextSync}</p>
          </div>
        </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="glass-surface p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Quick capture</h3>
            <p className="text-sm text-muted-foreground">Add an action item directly into the local database.</p>
          </div>
          <QuickCaptureForm />
        </div>
        <ProxySettingsCard proxy={dashboard.proxy} />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {dashboard.stats.map(({ detail, key, label, value }) => {
          const Icon = statIcons[key];

          return (
            <Card key={label} className="glass-surface">
              <CardContent className="p-5">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-sm shadow-black/8">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-3xl font-semibold">{value}</span>
                </div>
                <p className="font-medium">{label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="glass-surface">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Priority queue</h3>
                <p className="text-sm text-muted-foreground">Ready for review</p>
              </div>
              <Badge variant="outline">{dashboard.priorityTasks.length} items</Badge>
            </div>
            <div className="grid gap-3">
              {dashboard.priorityTasks.map((task) => (
                <div key={task.id} className="flex items-start gap-3 rounded-lg border border-white/78 bg-white/58 p-4 shadow-sm shadow-black/5 backdrop-blur">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-accent" />
                  <div>
                    <p className="text-sm leading-6">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {task.source} - {task.due_label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="gloss-panel border-black/80 bg-black text-white">
          <CardContent className="p-5 sm:p-6">
            <div className="relative z-10">
            <h3 className="text-lg font-semibold">Context snapshot</h3>
            <p className="mt-2 text-sm leading-6 text-white/58">The assistant memory layer is currently backed by local SQLite.</p>
            <div className="mt-6 grid gap-3">
              {dashboard.memories.map((item) => (
                <div key={item.id} className="rounded-lg border border-white/12 bg-white/8 p-4 backdrop-blur">
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-white/62">{item.detail}</p>
                  <p className="mt-2 text-xs text-white/38">{item.source}</p>
                </div>
              ))}
            </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
