import { useMemo, useState } from "react";
import { useClients, useDeliveries, usePlates, useUsers } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Trash2 } from "lucide-react";
import { store, uid } from "@/lib/store";
import { todayISO, formatDate } from "@/lib/format";
import { toast } from "sonner";

export default function Deliveries() {
  const deliveries = useDeliveries();
  const clients = useClients();
  const plates = usePlates();
  const users = useUsers();
  const drivers = users.filter((u) => u.role === "driver");

  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [clientId, setClientId] = useState("");
  const [date, setDate] = useState(todayISO());
  const [plateIds, setPlateIds] = useState<string[]>([]);
  const [driver1, setDriver1] = useState("");
  const [driver2, setDriver2] = useState("");

  const availablePlates = useMemo(() => plates.filter((p) => !clientId || p.clientId === clientId), [plates, clientId]);

  const list = useMemo(() => deliveries
    .filter((d) => {
      const c = clients.find((cl) => cl.id === d.clientId);
      return [c?.name, d.date, d.status].some((v) => (v ?? "").toLowerCase().includes(q.toLowerCase()));
    })
    .sort((a, b) => b.date.localeCompare(a.date)), [deliveries, clients, q]);

  const togglePlate = (id: string) =>
    setPlateIds((cur) => cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);

  const reset = () => { setClientId(""); setDate(todayISO()); setPlateIds([]); setDriver1(""); setDriver2(""); };

  const save = () => {
    if (!clientId) return toast.error("Selecione o cliente");
    if (plateIds.length === 0) return toast.error("Selecione ao menos uma placa");
    if (!driver1 || !driver2) return toast.error("Selecione os 2 entregadores");
    if (driver1 === driver2) return toast.error("Os entregadores devem ser diferentes");

    store.setDeliveries([
      { id: uid(), clientId, plateIds, date, driverIds: [driver1, driver2], status: "pending", createdAt: new Date().toISOString() },
      ...deliveries,
    ]);
    toast.success("Entrega cadastrada");
    reset();
    setOpen(false);
  };

  const remove = (id: string) => {
    if (!confirm("Excluir entrega?")) return;
    store.setDeliveries(deliveries.filter((d) => d.id !== id));
  };

  const driverName = (id: string) => users.find((u) => u.id === id)?.name ?? "—";

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Entregas</h1>
          <p className="text-sm text-muted-foreground">{deliveries.length} registradas</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
          <DialogTrigger asChild><Button><Plus /> Nova entrega</Button></DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Nova entrega</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Cliente *</Label>
                <Select value={clientId} onValueChange={(v) => { setClientId(v); setPlateIds([]); }}>
                  <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Data *</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
              <div>
                <Label>Placas *</Label>
                <div className="border rounded-md max-h-40 overflow-y-auto p-2 space-y-1.5">
                  {availablePlates.length === 0 && <p className="text-sm text-muted-foreground p-2">Selecione um cliente para ver as placas.</p>}
                  {availablePlates.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted/50 px-2 py-1.5 rounded">
                      <Checkbox checked={plateIds.includes(p.id)} onCheckedChange={() => togglePlate(p.id)} />
                      <span className="font-medium">{p.code}</span>
                      <span className="text-muted-foreground truncate">{p.description}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Entregador 1 *</Label>
                  <Select value={driver1} onValueChange={setDriver1}>
                    <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>{drivers.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Entregador 2 *</Label>
                  <Select value={driver2} onValueChange={setDriver2}>
                    <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>{drivers.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Buscar por cliente, data, status..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-muted/60">
              <tr className="text-left">
                <th className="px-4 py-2.5 font-medium">Data</th>
                <th className="px-4 py-2.5 font-medium">Cliente</th>
                <th className="px-4 py-2.5 font-medium">Placas</th>
                <th className="px-4 py-2.5 font-medium">Entregadores</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-2 py-2 w-12"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((d) => {
                const c = clients.find((cl) => cl.id === d.clientId);
                return (
                  <tr key={d.id} className="border-t">
                    <td className="px-4 py-2.5">{formatDate(d.date)}</td>
                    <td className="px-4 py-2.5 font-medium">{c?.name ?? "—"}</td>
                    <td className="px-4 py-2.5">{d.plateIds.length}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {d.driverIds.map(driverName).join(", ")}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant={d.status === "completed" ? "default" : "secondary"}>
                        {d.status === "completed" ? "Concluída" : "Pendente"}
                      </Badge>
                    </td>
                    <td className="px-2 py-2"><Button size="icon" variant="ghost" onClick={() => remove(d.id)}><Trash2 /></Button></td>
                  </tr>
                );
              })}
              {list.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Nenhuma entrega.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
