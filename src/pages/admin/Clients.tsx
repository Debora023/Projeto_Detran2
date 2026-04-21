import { useMemo, useState } from "react";
import { useClients, useDeliveries, usePlates } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { store, uid } from "@/lib/store";
import { Client, ClientType } from "@/lib/types";
import { Eye, Plus, Search, Trash2 } from "lucide-react";
import { formatCNPJ, formatCPF, formatDate } from "@/lib/format";
import { toast } from "sonner";

const empty = (): Client => ({
  id: "", type: "PJ", name: "", document: "", address: "", city: "", phone: "", createdAt: "",
});

export default function Clients() {
  const clients = useClients();
  const deliveries = useDeliveries();
  const plates = usePlates();
  const [q, setQ] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [openDetail, setOpenDetail] = useState<Client | null>(null);
  const [form, setForm] = useState<Client>(empty());

  const list = useMemo(() => clients.filter((c) =>
    [c.name, c.document, c.address, c.city].some((v) => (v ?? "").toLowerCase().includes(q.toLowerCase()))
  ), [clients, q]);

  const save = () => {
    if (!form.name.trim() || !form.address.trim()) {
      toast.error("Nome e endereço são obrigatórios");
      return;
    }
    const all = store.getClients();
    const newClient = { ...form, id: uid(), createdAt: new Date().toISOString() };
    store.setClients([newClient, ...all]);
    toast.success("Cliente cadastrado");
    setForm(empty());
    setOpenForm(false);
  };

  const remove = (id: string) => {
    if (!confirm("Excluir este cliente?")) return;
    store.setClients(store.getClients().filter((c) => c.id !== id));
    toast.success("Cliente removido");
  };

  const lastDeliveries = (clientId: string) =>
    deliveries.filter((d) => d.clientId === clientId)
      .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clientes</h1>
          <p className="text-sm text-muted-foreground">{clients.length} cadastrados</p>
        </div>
        <Dialog open={openForm} onOpenChange={setOpenForm}>
          <DialogTrigger asChild>
            <Button><Plus /> Novo cliente</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Novo cliente</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Tipo</Label>
                <Select value={form.type} onValueChange={(v: ClientType) => setForm({ ...form, type: v, document: "" })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PJ">Pessoa Jurídica (PJ)</SelectItem>
                    <SelectItem value="PF">Pessoa Física (PF)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Nome / Razão social *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div><Label>{form.type === "PJ" ? "CNPJ" : "CPF"} (opcional)</Label>
                <Input value={form.document ?? ""} onChange={(e) =>
                  setForm({ ...form, document: form.type === "PJ" ? formatCNPJ(e.target.value) : formatCPF(e.target.value) })} />
              </div>
              <div><Label>Endereço *</Label>
                <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Cidade/UF</Label>
                  <Input value={form.city ?? ""} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div><Label>Telefone</Label>
                  <Input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenForm(false)}>Cancelar</Button>
              <Button onClick={save}>Salvar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Buscar por nome, documento, endereço..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {list.map((c) => (
          <Card key={c.id} className="p-4 card-elevated">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold truncate">{c.name}</h3>
              <Badge variant="secondary">{c.type}</Badge>
            </div>
            <p className="text-sm text-muted-foreground truncate">{c.document || "—"}</p>
            <p className="text-sm mt-2 line-clamp-2">{c.address}{c.city ? ` — ${c.city}` : ""}</p>
            <div className="flex gap-2 mt-3">
              <Button size="sm" variant="outline" className="flex-1" onClick={() => setOpenDetail(c)}><Eye /> Ver</Button>
              <Button size="sm" variant="ghost" onClick={() => remove(c.id)}><Trash2 /></Button>
            </div>
          </Card>
        ))}
        {list.length === 0 && <p className="text-sm text-muted-foreground col-span-full text-center py-8">Nenhum cliente encontrado.</p>}
      </div>

      <Dialog open={!!openDetail} onOpenChange={(o) => !o && setOpenDetail(null)}>
        <DialogContent className="max-w-lg">
          {openDetail && (
            <>
              <DialogHeader><DialogTitle>{openDetail.name}</DialogTitle></DialogHeader>
              <Tabs defaultValue="info">
                <TabsList className="grid grid-cols-2 w-full">
                  <TabsTrigger value="info">Informações</TabsTrigger>
                  <TabsTrigger value="deliveries">Últimas entregas</TabsTrigger>
                </TabsList>
                <TabsContent value="info" className="space-y-2 text-sm pt-2">
                  <p><span className="text-muted-foreground">Tipo:</span> {openDetail.type}</p>
                  <p><span className="text-muted-foreground">Documento:</span> {openDetail.document || "—"}</p>
                  <p><span className="text-muted-foreground">Endereço:</span> {openDetail.address}</p>
                  <p><span className="text-muted-foreground">Cidade:</span> {openDetail.city || "—"}</p>
                  <p><span className="text-muted-foreground">Telefone:</span> {openDetail.phone || "—"}</p>
                </TabsContent>
                <TabsContent value="deliveries" className="pt-2">
                  <ul className="space-y-2">
                    {lastDeliveries(openDetail.id).map((d) => (
                      <li key={d.id} className="border rounded-md p-3 text-sm">
                        <div className="flex justify-between">
                          <span className="font-medium">{formatDate(d.date)}</span>
                          <Badge variant={d.status === "completed" ? "default" : "secondary"}>
                            {d.status === "completed" ? "Concluída" : "Pendente"}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mt-1">
                          {d.plateIds.length} {d.plateIds.length === 1 ? "placa" : "placas"}
                          {d.proof ? ` • Recebido por ${d.proof.receiverName}` : ""}
                        </p>
                      </li>
                    ))}
                    {lastDeliveries(openDetail.id).length === 0 &&
                      <p className="text-sm text-muted-foreground text-center py-4">Nenhuma entrega registrada.</p>}
                  </ul>
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
