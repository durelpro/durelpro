import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

const SHOE_SIZES = [
  { eu: "39", us: "6.5", uk: "6", cm: "24.5" },
  { eu: "40", us: "7", uk: "6.5", cm: "25.0" },
  { eu: "41", us: "8", uk: "7", cm: "26.0" },
  { eu: "42", us: "8.5", uk: "7.5", cm: "26.5" },
  { eu: "43", us: "9.5", uk: "8.5", cm: "27.5" },
  { eu: "44", us: "10", uk: "9", cm: "28.0" },
  { eu: "45", us: "11", uk: "10", cm: "29.0" },
  { eu: "46", us: "12", uk: "11", cm: "30.0" },
] as const;

const CLOTHING_SIZES = [
  { size: "S", chest: "88–94 cm", waist: "74–80 cm" },
  { size: "M", chest: "95–101 cm", waist: "81–87 cm" },
  { size: "L", chest: "102–108 cm", waist: "88–94 cm" },
  { size: "XL", chest: "109–116 cm", waist: "95–102 cm" },
  { size: "XXL", chest: "117–124 cm", waist: "103–110 cm" },
] as const;

export default function GuideDesTaillesPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-10">
      <header className="space-y-3">
        <Badge variant="gold">GUIDE DES TAILLES ZAPATA</Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          Correspondances Chaussures & Prêt-à-Porter
        </h1>
        <p className="max-w-2xl text-sm text-[var(--color-fg-muted)]">
          Mesurez la longueur de votre pied du talon à l&apos;orteil le plus long
          en fin de journée pour choisir la pointure exacte.
        </p>
      </header>

      <Card variant="luxury">
        <CardHeader>
          <CardTitle>Chaussures & Sneakers (EU / US / UK / CM)</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border-strong)] text-xs uppercase tracking-wider text-[var(--color-gold-text)]">
                <th className="py-3 pr-4">EU</th>
                <th className="py-3 pr-4">US</th>
                <th className="py-3 pr-4">UK</th>
                <th className="py-3">Longueur pied (cm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {SHOE_SIZES.map((row) => (
                <tr key={row.eu}>
                  <td className="py-2.5 pr-4 font-semibold text-[var(--color-fg)]">{row.eu}</td>
                  <td className="py-2.5 pr-4">{row.us}</td>
                  <td className="py-2.5 pr-4">{row.uk}</td>
                  <td className="py-2.5 font-mono">{row.cm} cm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vêtements & Tenues Traditionnelles Modernes</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[380px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border-strong)] text-xs uppercase tracking-wider text-[var(--color-gold-text)]">
                <th className="py-3 pr-4">Taille</th>
                <th className="py-3 pr-4">Tour de poitrine</th>
                <th className="py-3">Tour de taille</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {CLOTHING_SIZES.map((row) => (
                <tr key={row.size}>
                  <td className="py-2.5 pr-4 font-semibold text-[var(--color-fg)]">{row.size}</td>
                  <td className="py-2.5 pr-4">{row.chest}</td>
                  <td className="py-2.5">{row.waist}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
