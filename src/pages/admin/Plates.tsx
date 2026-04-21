import { useMemo, useState } from "react";
import { useClients, usePlates } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Trash2 } from "lucide-react";
import { store, uid } from "@/lib/store";
import { toast } from "sonner";

export default function Plates() {
  const plates = usePlates();
  const clients = useClients();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [desc, setDesc] = useState("");
  const [clientId, setClientId] = useState("");

  const list = useMemo(() => plates.filter((p) => {
    const c = clients.find((cl) => cl.id === p.clientId);
    return [p.code, p.description, c?.name].some((v) => (v ?? "").toLowerCase().includes(q.toLowerCase()));
  }), [plates, clients, q]);

  const save = () => {
    if (!code.trim() || !clientId) return toast.error("Código e cliente são obrigatórios");
    store.setPlates([{ id: uid(), code: code.trim(), description: desc.trim(), clientId, createdAt: new Date().toISOString() }, ...plates]);
    toast.success("Placa cadastrada");
    setCode(""); setDesc(""); setClientId(""); setOpen(false);
  };

  const remove = (id: string) => {
    if (!confirm("Excluir placa?")) return;
    store.setPlates(plates.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Placas</h1>
          <p className="text-sm text-muted-foreground">{plates.length} cadastradas</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus /> Nova placa</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nova placa</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Código *</Label><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="PL-0001" /></div>
              <div><Label>Descrição</Label><Input value={desc} onChange={(e) => setDesc(e.target.value)} /></div>
              <div><Label>Cliente *</Label>
                <Select value={clientId} onValueChange={setClientId}>
                  <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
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
        <Input placeholder="Buscar..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr className="text-left">
              <th className="px-4 py-2.5 font-medium">Código</th>
              <th className="px-4 py-2.5 font-medium">Descrição</th>
              <th className="px-4 py-2.5 font-medium hidden sm:table-cell">Cliente</th>
              <th className="px-4 py-2.5 w-12"></th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const c = clients.find((cl) => cl.id === p.clientId);
              return (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-2.5 font-medium">{p.code}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{p.description || "—"}</td>
                  <td className="px-4 py-2.5 hidden sm:table-cell">{c?.name ?? "—"}</td>
                  <td className="px-2 py-2"><Button size="icon" variant="ghost" onClick={() => remove(p.id)}><Trash2 /></Button></td>
                </tr>
              );
            })}
            {list.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Nenhuma placa.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
