import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export default function MentionsLegalesPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-10">
      <header className="space-y-3">
        <Badge variant="gold">INFORMATIONS LÉGALES & CONFIDENTIALITÉ</Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)]">
          Mentions Légales & Protection des Données
        </h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Éditeur de la plateforme</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 leading-relaxed">
          <p>
            <strong>ZAPATA Shop</strong> — Maison de mode premium basée au
            Cameroun (marchés Cameroun, Afrique et Europe).
          </p>
          <p className="text-xs text-[var(--color-fg-muted)]">
            Les coordonnées juridiques définitives (RCCM, NIU, adresse de siège
            et contact officiel) sont configurables par le propriétaire via les
            paramètres boutique (`StoreSettings`).
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Protection des données personnelles & Sécurité</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 leading-relaxed">
          <p>
            Les mots de passe clients sont systématiquement hachés (bcrypt coût
            12) et jamais stockés en clair. Aucune donnée bancaire sensible
            n&apos;est conservée sur les serveurs ZAPATA Shop.
          </p>
          <p>
            Les photographies originales du propriétaire sont distinguées des
            visuels illustratifs générés, lesquels portent systématiquement la
            mention « Visuel illustratif ».
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
