import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export default function LivraisonRetoursPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-10">
      <header className="space-y-3">
        <Badge variant="gold">EXPÉDITION & SERVICE CLIENT</Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          Livraison & Retours
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base">
          Des modalités claires, conçues pour les réalités du Cameroun (Douala,
          Yaoundé, régions) ainsi que pour nos clients en Afrique et en Europe.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        <Card variant="luxury">
          <CardHeader>
            <Badge variant="gold" className="w-fit">CAMEROUN</Badge>
            <CardTitle className="mt-2">Douala & Yaoundé</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>Livraison par coursier dédié avec confirmation par téléphone et suivi d&apos;étapes transparent.</p>
            <p className="text-xs text-[var(--color-gold-text)]">Délai estimé : 24 h à 48 h ouvrées</p>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <Badge variant="neutral" className="w-fit">AFRIQUE</Badge>
            <CardTitle className="mt-2">Autres villes & CEMAC</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>Expédition sécurisée par transporteur partenaire vers Bafoussam, Garoua, Kribi, Libreville, Abidjan et Dakar.</p>
            <p className="text-xs text-[var(--color-gold-text)]">Délai estimé : 2 à 5 jours ouvrés</p>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <Badge variant="neutral" className="w-fit">EUROPE</Badge>
            <CardTitle className="mt-2">France & Europe</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>Envoi international suivi avec emballage renforcé et facture détaillée en XAF / EUR.</p>
            <p className="text-xs text-[var(--color-gold-text)]">Délai estimé : 5 à 8 jours ouvrés</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Politique d&apos;échange et de retour</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 leading-relaxed">
          <p>
            Les articles non portés, non lavés et dans leur boîte ou emballage d&apos;origine complet peuvent faire l&apos;objet d&apos;une demande d&apos;échange de pointure/taille ou de retour sous 7 jours après réception.
          </p>
          <p>
            Pour des raisons d&apos;hygiène, les parfums ouverts et les pièces sur mesure ne sont pas éligibles au retour sauf défaut avéré.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
