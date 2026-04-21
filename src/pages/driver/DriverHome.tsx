import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useClients, useDeliveries, usePlates } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, LogOut, MapPin, Package, ClipboardCheck, CheckCircle2 } from "lucide-react";
import { todayISO, formatDate } from "@/lib/format";

export default function DriverHome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const deliveries = useDeliveries();
  const clients = useClients();
  const plates = usePlates();

  const [date, setDate] = useState(todayISO());

  const list = useMemo(() => {
    return deliveries
      .filter((d) => d.driverIds.includes(user!.id) && d.date === date)
      .sort((a, b) => (a.status === "completed" ? 1 : -1));
  }, [deliveries, date, user]);

  const clientById = (id: string) => clients.find((c) => c.id === id);
  const plateCount = (ids: string[]) => ids.length;

  const completed = list.filter((d) => d.status === "completed").length;

  return (
    <div className="min-h-dvh surface">
      {/* Header */}
      <header className="bg-primary text-primary-foreground sticky top-0 z-10 shadow-soft">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" />
            <div className="leading-tight">
              <p className="text-xs opacity-75">Entregador</p>
              <p className="text-sm font-medium">{user?.name}</p>
            </div>
          </div>
          <Button size="icon" variant="ghost" className="text-primary-foreground hover:bg-white/10"
            onClick={() => { logout(); navigate("/login"); }}>
            <LogOut />
          </Button>
        </div>
      </header>

      <main className="px-4 py-5 max-w-2xl mx-auto pb-24">
        <h1 className="text-xl font-semibold mb-1">Suas entregas</h1>
        <p className="text-sm text-muted-foreground mb-4">Selecione a data para visualizar a rota</p>

        <Card className="p-3 mb-4 card-elevated">
          <label className="text-xs font-medium text-muted-foreground">Data</label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 tap-target" />
          <div className="flex justify-between mt-3 text-xs text-muted-foreground">
            <span>{list.length} entregas</span>
            <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> {completed} concluídas</span>
          </div>
        </Card>

        <div className="space-y-3">
          {list.length === 0 && (
            <Card className="p-8 text-center text-muted-foreground">
              <Package className="h-10 w-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Nenhuma entrega para {formatDate(date)}</p>
            </Card>
          )}
          {list.map((d) => {
            const c = clientById(d.clientId);
            const done = d.status === "completed";
            return (
              <Card key={d.id} onClick={() => navigate(`/entregador/entrega/${d.id}`)}
                className={`p-4 card-elevated cursor-pointer active:scale-[0.99] transition-transform ${done ? "opacity-70" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{c?.name ?? "—"}</h3>
                      {done && <Badge className="bg-success text-success-foreground hover:bg-success">Entregue</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground flex items-start gap-1.5">
                      <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                      <span className="line-clamp-2">{c?.address}{c?.city ? ` — ${c.city}` : ""}</span>
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-sm">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{plateCount(d.plateIds)}</span>
                      <span className="text-muted-foreground">{plateCount(d.plateIds) === 1 ? "placa" : "placas"}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground mt-1" />
                </div>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
