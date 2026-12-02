# ZAPATA SHOP — VARIABLES D'ENVIRONNEMENT

Ce document recense **toutes** les variables d'environnement utilisées par ZAPATA Shop.  
Le fichier modèle [`.env.example`](../.env.example) doit toujours rester synchronisé et **exempt de toute vraie valeur secrète**.

---

## 1. Variables obligatoires

| Variable | Portée | Exemple | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | Serveur | `postgresql://user:pass@host:5432/zapata_shop?schema=public` | Chaîne de connexion PostgreSQL (ajouter `?sslmode=require` en production) |
| `AUTH_SECRET` | Serveur | *(généré via `openssl rand -base64 32`)* | Secret cryptographique Auth.js v5 pour signer les jetons JWT de session |
| `NEXT_PUBLIC_APP_URL` | Public | `https://zapatashop.cm` | URL canonique utilisée pour SEO (`sitemap.xml`, `robots.txt`) et liens de réinitialisation |

---

## 1b. E-mails transactionnels (réinitialisation de mot de passe)

Configurer **un** des trois fournisseurs ci-dessous pour que les e-mails de réinitialisation (`/mot-de-passe-oublie`) soient réellement délivrés dans la boîte mail des utilisateurs (ex. Gmail SMTP avec mot de passe d'application, Brevo, ou Resend) :

| Variable | Portée | Exemple | Description |
| --- | --- | --- | --- |
| `EMAIL_PROVIDER` | Serveur | *(auto)* | Optionnel (`resend`, `brevo`, `smtp`) — auto-détecté si omis |
| `EMAIL_FROM` | Serveur | `ZAPATA Shop <votre-email@gmail.com>` | Adresse expéditeur (obligatoire pour Brevo ; déduite de `SMTP_USER` si SMTP) |
| `RESEND_API_KEY` | Serveur | `re_...` | Clé API Resend (recommandé sur domaine vérifié) |
| `BREVO_API_KEY` | Serveur | `xkeysib-...` | Clé API Brevo (fonctionne aussi avec une adresse expéditeur Gmail vérifiée) |
| `SMTP_HOST` | Serveur | `smtp.gmail.com` | Serveur SMTP (Gmail, Outlook, OVH, Zoho, Mailtrap…) |
| `SMTP_PORT` | Serveur | `465` ou `587` | Port SMTP (`465` = SSL/TLS implicite, `587` = STARTTLS) |
| `SMTP_SECURE` | Serveur | `true` (port 465) / `false` (port 587) | TLS implicite ou négociation STARTTLS |
| `SMTP_USER` | Serveur | `votre-email@gmail.com` | Identifiant / e-mail du compte SMTP |
| `SMTP_PASS` | Serveur | *(mot de passe d'application)* | Mot de passe SMTP ou mot de passe d'application Gmail (16 caractères) |

---

## 2. Paramètres commerciaux & Boutique (optionnels, administrables en base)

| Variable | Portée | Défaut | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | Public | `fr` | Langue initiale (`fr` ou `en`) |
| `NEXT_PUBLIC_DEFAULT_CURRENCY` | Public | `XAF` | Devise principale (`XAF`, `EUR`, `USD`) |
| `NEXT_PUBLIC_FX_EUR_TO_XAF` | Public | `655.957` | Taux de conversion initial EUR → XAF (administrable dans `/admin`) |
| `NEXT_PUBLIC_FX_USD_TO_XAF` | Public | `605` | Taux de conversion initial USD → XAF (administrable dans `/admin`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public | *(vide)* | Numéro WhatsApp boutique de repli si non renseigné dans `StoreSettings.whatsappNumber` |

---

## 3. Paiements (obligatoires uniquement en mode `PRODUCTION`)

En mode `SANDBOX`, les parcours sont clairement étiquetés comme tests sans aucun débit réel. En mode `PRODUCTION`, un fournisseur sans clé est **explicitement bloqué** côté serveur.

| Variable | Portée | Description |
| --- | --- | --- |
| `PAYMENT_MODE` | Serveur | `sandbox` ou `production` (surchargé par `StoreSettings.paymentMode`) |
| `PAYMENT_WEBHOOK_SECRET` | Serveur | Secret partagé HMAC-SHA256 pour vérifier les webhooks paiements |
| `ORANGE_MONEY_MERCHANT_KEY` | Serveur | Clé marchand API Orange Money Cameroun |
| `ORANGE_MONEY_WEBHOOK_SECRET` | Serveur | Secret webhook dédié Orange Money |
| `MTN_MOMO_API_KEY` | Serveur | Clé API MTN Mobile Money Cameroun |
| `MTN_MOMO_WEBHOOK_SECRET` | Serveur | Secret webhook dédié MTN MoMo |
| `STRIPE_SECRET_KEY` | Serveur | Clé secrète Stripe (`sk_live_...` en prod, `sk_test_...` en test) |
| `STRIPE_WEBHOOK_SECRET` | Serveur | Secret de signature webhook Stripe (`whsec_...`) |

---

## 4. Intelligence Artificielle, Médias & Cartographie (optionnels)

Sans ces clés, le Bot ZAPATA, le Styliste IA, le pipeline d'images et les cartes OpenStreetMap fonctionnent en mode déterministe/local sans erreur.

| Variable | Portée | Défaut | Description |
| --- | --- | --- | --- |
| `AI_PROVIDER` | Serveur | `procedural` | Fournisseur du générateur de visuels (`procedural`, `gemini`, `openai`, `replicate`, `fal`, `stability`) |
| `GEMINI_API_KEY` | Serveur | *(vide)* | Clé Google Gemini pour génération d'images et enrichissement rédactionnel IA |
| `OPENAI_API_KEY` | Serveur | *(vide)* | Clé OpenAI pour génération d'images et enrichissement rédactionnel IA |
| `REPLICATE_API_TOKEN` | Serveur | *(vide)* | Token Replicate (génération médias) |
| `FAL_KEY` | Serveur | *(vide)* | Clé fal.ai (génération médias) |
| `STABILITY_API_KEY` | Serveur | *(vide)* | Clé Stability AI (génération médias) |
| `REMOVEBG_API_KEY` | Serveur | *(vide)* | Clé Remove.bg (détourage photo) |
| `PHOTOROOM_API_KEY` | Serveur | *(vide)* | Clé Photoroom (détourage photo) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Serveur | *(vide)* | Stockage médias cloud optionnel |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Public | *(vide)* | Optionnel ; par défaut Leaflet utilise OpenStreetMap sans clé |

---

## 5. Amorçage & Observabilité (optionnels)

| Variable | Portée | Description |
| --- | --- | --- |
| `SEED_OWNER_EMAIL` | Serveur (CLI) | E-mail du premier compte `OWNER` créé lors de `pnpm db:seed` |
| `SEED_OWNER_PASSWORD` | Serveur (CLI) | Mot de passe fort du premier compte `OWNER` (jamais commité) |
| `SENTRY_DSN` | Serveur | Optionnel — suivi des erreurs applicatives en production |
| `LOG_LEVEL` | Serveur | Niveau de journalisation (`info`, `warn`, `error`) |
