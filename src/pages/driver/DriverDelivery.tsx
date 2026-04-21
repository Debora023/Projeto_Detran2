import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useClients, useDeliveries, usePlates } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Camera, CheckCircle2, MapPin, Package, Phone, X } from "lucide-react";
import { store } from "@/lib/store";
import { toast } from "sonner";
import { SignaturePad } from "@/components/app/SignaturePad";
import { formatCPF } from "@/lib/format";

export default function DriverDelivery() {
  const { id } = useParams();
  const navigate = useNavigate();
  const deliveries = useDeliveries();
  const clients = useClients();
  const plates = usePlates();

  const delivery = useMemo(() => deliveries.find((d) => d.id === id), [deliveries, id]);
  const client = delivery ? clients.find((c) => c.id === delivery.clientId) : null;
  const deliveryPlates = useMemo(
    () => (delivery ? plates.filter((p) => delivery.plateIds.includes(p.id)) : []),
    [plates, delivery],
  );

  const [arrived, setArrived] = useState(delivery?.status === "completed");
  const [receiverName, setReceiverName] = useState(delivery?.proof?.receiverName ?? "");
  const [receiverDoc, setReceiverDoc] = useState(delivery?.proof?.receiverDocument ?? "");
  const [photo, setPhoto] = useState<string | null>(delivery?.proof?.photoDataUrl ?? null);
  const [signature, setSignature] = useState<string | null>(delivery?.proof?.signatureDataUrl ?? null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!delivery || !client) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Entrega não encontrada.</p>
        <Button className="mt-4" onClick={() => navigate(-1)}>Voltar</Button>
      </div>
    );
  }

  const done = delivery.status === "completed";

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const submit = () => {
    if (!receiverName.trim()) return toast.error("Informe o nome de quem recebeu");
    if (!receiverDoc.trim()) return toast.error("Informe o CPF de quem recebeu");
    if (!photo && !signature) return toast.error("Anexe uma foto da fachada ou colete a assinatura");

    const all = store.getDeliveries();
    const updated = all.map((d) =>
      d.id === delivery.id
        ? {
            ...d,
            status: "completed" as const,
            proof: {
              receiverName: receiverName.trim(),
              receiverDocument: receiverDoc.trim(),
              photoDataUrl: photo ?? undefined,
              signatureDataUrl: signature ?? undefined,
              completedAt: new Date().toISOString(),
            },
          }
        : d,
    );
    store.setDeliveries(updated);
    toast.success("Entrega registrada com sucesso!");
    navigate("/entregador");
  };

  return (
    <div className="min-h-dvh surface pb-32">
      <header className="bg-primary text-primary-foreground sticky top-0 z-10 shadow-soft">
        <div className="px-2 py-3 flex items-center gap-2">
          <Button size="icon" variant="ghost" className="text-primary-foreground hover:bg-white/10" onClick={() => navigate(-1)}>
            <ArrowLeft />
          </Button>
          <div className="flex-1 min-w-0">
            <p className="text-xs opacity-75">Entrega</p>
            <p className="text-sm font-medium truncate">{client.name}</p>
          </div>
          {done && <Badge className="bg-success text-success-foreground hover:bg-success mr-2">Entregue</Badge>}
        </div>
      </header>

      <main className="px-4 py-5 max-w-2xl mx-auto space-y-4">
        {/* Cliente */}
        <Card className="p-4 card-elevated">
          <h2 className="font-semibold mb-2">{client.name}</h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <span>{client.address}{client.city ? ` — ${client.city}` : ""}</span>
            </div>
            {client.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${client.phone}`} className="underline">{client.phone}</a>
              </div>
            )}
          </div>
        </Card>

        {/* Placas */}
        <Card className="p-4 card-elevated">
          <div className="flex items-center gap-2 mb-3">
            <Package className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-semibold">Placas ({deliveryPlates.length})</h3>
          </div>
          <ul className="space-y-2">
            {deliveryPlates.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm border rounded-md px-3 py-2">
                <span className="font-medium">{p.code}</span>
                <span className="text-muted-foreground truncate ml-2">{p.description}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Ação principal */}
        {!arrived && !done && (
          <Button className="w-full h-14 text-base" onClick={() => setArrived(true)}>
            <MapPin /> Cheguei no local
          </Button>
        )}

        {(arrived || done) && (
          <Card className="p-4 card-elevated space-y-4">
            <h3 className="font-semibold">Comprovante de entrega</h3>
            <div className="space-y-2">
              <Label htmlFor="rname">Nome de quem recebeu</Label>
              <Input id="rname" value={receiverName} onChange={(e) => setReceiverName(e.target.value)}
                placeholder="Nome completo" disabled={done} className="tap-target" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rdoc">CPF</Label>
              <Input id="rdoc" inputMode="numeric" value={receiverDoc}
                onChange={(e) => setReceiverDoc(formatCPF(e.target.value))}
                placeholder="000.000.000-00" disabled={done} className="tap-target" />
            </div>

            {/* Foto */}
            <div className="space-y-2">
              <Label>Foto da fachada</Label>
              {photo ? (
                <div className="relative">
                  <img src={photo} alt="Fachada" className="rounded-md w-full max-h-64 object-cover border" />
                  {!done && (
                    <Button type="button" size="icon" variant="secondary" className="absolute top-2 right-2"
                      onClick={() => setPhoto(null)}>
                      <X />
                    </Button>
                  )}
                </div>
              ) : (
                !done && (
                  <>
                    <input ref={fileRef} type="file" accept="image/*" capture="environment"
                      className="hidden" onChange={handlePhoto} />
                    <Button type="button" variant="outline" className="w-full tap-target"
                      onClick={() => fileRef.current?.click()}>
                      <Camera /> Tirar foto
                    </Button>
                  </>
                )
              )}
            </div>

            {/* Assinatura */}
            <div className="space-y-2">
              <Label>Assinatura do recebedor</Label>
              {done && signature ? (
                <img src={signature} alt="Assinatura" className="rounded-md border bg-white max-h-44 mx-auto" />
              ) : !done ? (
                <SignaturePad onChange={setSignature} />
              ) : (
                <p className="text-sm text-muted-foreground">Sem assinatura</p>
              )}
            </div>

            {!done && (
              <Button onClick={submit} className="w-full h-12 bg-success text-success-foreground hover:bg-success/90">
                <CheckCircle2 /> Confirmar entrega
              </Button>
            )}
          </Card>
        )}
      </main>
    </div>
  );
}
