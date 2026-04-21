import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ClipboardCheck, ShieldCheck, Truck } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Informe email e senha");
      return;
    }
    const user = login(email);
    if (!user) {
      toast.error("Usuário não encontrado", { description: "Use o acesso rápido abaixo." });
      return;
    }
    toast.success(`Bem-vindo, ${user.name}`);
    navigate(user.role === "admin" ? "/admin" : "/entregador", { replace: true });
  };

  const quickLogin = (role: "admin" | "driver") => {
    const u = login("", role);
    if (u) navigate(role === "admin" ? "/admin" : "/entregador", { replace: true });
  };

  return (
    <div className="min-h-dvh surface flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-soft mb-3">
            <ClipboardCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">PlacaProtocolo</h1>
          <p className="text-sm text-muted-foreground">Gestão de protocolos de entrega</p>
        </div>

        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Entrar</CardTitle>
            <CardDescription>Acesse com seu email corporativo</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" placeholder="seu@email.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} className="tap-target" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <Input id="password" type="password" autoComplete="current-password" placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)} className="tap-target" />
              </div>
              <Button type="submit" className="w-full tap-target">Entrar</Button>
            </form>

            <div className="mt-6 pt-6 border-t">
              <p className="text-xs uppercase tracking-wide text-muted-foreground text-center mb-3">Acesso rápido (demo)</p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="tap-target" onClick={() => quickLogin("driver")}>
                  <Truck /> Entregador
                </Button>
                <Button variant="outline" className="tap-target" onClick={() => quickLogin("admin")}>
                  <ShieldCheck /> Administrador
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()} PlacaProtocolo
        </p>
      </div>
    </div>
  );
}
