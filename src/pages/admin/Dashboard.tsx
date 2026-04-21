import { useMemo } from "react";
import { useClients, useDeliveries } from "@/lib/hooks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Package, TrendingDown, TrendingUp, Truck, Users, CheckCircle2 } from "lucide-react";

function startOfWeek(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - x.getDay());
  return x;
}

export default function Dashboard() {
  const deliveries = useDeliveries();
  const clients = useClients();

  const stats = useMemo(() => {
    const total = deliveries.length;
    const completed = deliveries.filter((d) => d.status === "completed").length;
    const pending = total - completed;

    const now = new Date();
    const wkStart = startOfWeek(now);
    const lastWkStart = new Date(wkStart); lastWkStart.setDate(lastWkStart.getDate() - 7);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const inRange = (iso: string, from: Date, to: Date) => {
      const d = new Date(iso);
      return d >= from && d < to;
    };

    const thisWeek = deliveries.filter((d) => d.status === "completed" && inRange(d.proof?.completedAt ?? d.createdAt, wkStart, new Date(wkStart.getTime() + 7 * 86400000))).length;
    const lastWeek = deliveries.filter((d) => d.status === "completed" && inRange(d.proof?.completedAt ?? d.createdAt, lastWkStart, wkStart)).length;
    const thisMonth = deliveries.filter((d) => d.status === "completed" && inRange(d.proof?.completedAt ?? d.createdAt, monthStart, new Date(now.getFullYear(), now.getMonth() + 1, 1))).length;
    const lastMonth = deliveries.filter((d) => d.status === "completed" && inRange(d.proof?.completedAt ?? d.createdAt, lastMonthStart, monthStart)).length;

    const weekDelta = lastWeek === 0 ? (thisWeek > 0 ? 100 : 0) : Math.round(((thisWeek - lastWeek) / lastWeek) * 100);
    const monthDelta = lastMonth === 0 ? (thisMonth > 0 ? 100 : 0) : Math.round(((thisMonth - lastMonth) / lastMonth) * 100);

    // Daily series last 7 days
    const days: { day: string; entregas: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const count = deliveries.filter((dl) => dl.status === "completed" && (dl.proof?.completedAt ?? "").slice(0, 10) === iso).length;
      days.push({ day: d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""), entregas: count });
    }

    return { total, completed, pending, thisWeek, lastWeek, thisMonth, lastMonth, weekDelta, monthDelta, days };
  }, [deliveries]);

  const pieData = [
    { name: "Concluídas", value: stats.completed },
    { name: "Pendentes", value: stats.pending },
  ];
  const pieColors = ["hsl(var(--primary))", "hsl(var(--muted-foreground))"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Visão geral das operações</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard icon={Truck} label="Total de entregas" value={stats.total} />
        <StatCard icon={CheckCircle2} label="Concluídas" value={stats.completed} />
        <StatCard icon={Package} label="Pendentes" value={stats.pending} />
        <StatCard icon={Users} label="Clientes" value={clients.length} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Esta semana vs anterior</CardDescription>
            <CardTitle className="text-3xl flex items-baseline gap-2">
              {stats.thisWeek}
              <Delta value={stats.weekDelta} />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Semana anterior: {stats.lastWeek} entregas
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Este mês vs anterior</CardDescription>
            <CardTitle className="text-3xl flex items-baseline gap-2">
              {stats.thisMonth}
              <Delta value={stats.monthDelta} />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Mês anterior: {stats.lastMonth} entregas
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Entregas nos últimos 7 dias</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.days}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis allowDecimals={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Bar dataKey="entregas" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Status</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {pieData.map((_, i) => <Cell key={i} fill={pieColors[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 -mt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" /> Concluídas</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-muted-foreground" /> Pendentes</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs text-muted-foreground">{label}</p>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-2xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

function Delta({ value }: { value: number }) {
  const positive = value >= 0;
  const Icon = positive ? TrendingUp : TrendingDown;
  return (
    <span className={`text-sm font-medium inline-flex items-center gap-0.5 ${positive ? "text-success" : "text-destructive"}`}>
      <Icon className="h-3.5 w-3.5" />
      {positive ? "+" : ""}{value}%
    </span>
  );
}
