# ZAPATA SHOP — BASE DE DONNÉES, MIGRATIONS & SAUVEGARDES

**SGBD :** PostgreSQL 14+  
**ORM :** Prisma 6 (`prisma/schema.prisma`)  
**Dernière mise à jour :** 28 novembre 2026

---

## 1. Modèles de données (26 modèles)

| Domaine | Modèles Prisma |
| --- | --- |
| **Auth & RBAC** | `Role`, `User`, `Account`, `Session`, `VerificationToken`, `PasswordResetToken` |
| **Catalogue & Stocks** | `ProductCategory`, `Product`, `ProductVariant`, `Inventory`, `ProductImage` |
| **Panier, Commandes & Paiements** | `Cart`, `CartItem`, `Address`, `Promotion`, `Order`, `OrderItem`, `Payment` |
| **Engagement, Fidélité & Parrainage** | `Review`, `ProductQuestion`, `Wishlist`, `LoyaltyAccount`, `LoyaltyTransaction`, `Referral` |
| **Logistique, Temps réel & Gouvernance** | `Delivery`, `Notification`, `Conversation`, `Message`, `StoreSettings`, `AuditLog` |

### Garanties d'intégrité clés

- **Prix XAF entiers** (`Int`) : zéro erreur d'arrondi flottant.
- **Stock atomique** (`Inventory.quantity`, `reservedQuantity`) : vérifié et décrémenté/restitué exclusivement dans des transactions Prisma (`TX_OPTIONS`).
- **Idempotence financière & fidélité** : `Payment.externalRef @unique`, `LoyaltyTransaction.referenceKey @unique` (rend toute double récompense mathématiquement impossible).
- **Traçabilité** : chaque mutation sensible crée un enregistrement dans `AuditLog`.

---

## 2. Historique des migrations Prisma

1. `20261128025453_init_zapata_phase2` — Schéma fondationnel complet (25 modèles, RBAC, catalogue, commandes, paiements, livraisons, fidélité, audit).
2. `20261128045715_add_product_questions_phase4` — Modèle `ProductQuestion` (Q&A fiches produits + modération).
3. `20261128140803_add_shipping_config_phase7` — Colonne `StoreSettings.shippingConfig` (`Json?`) pour administrer les tarifs et seuils de livraison côté serveur.

### Commandes de migration

```bash
# Développement (crée et applique une nouvelle migration)
pnpm db:migrate

# Test / Pré-production / Production (applique uniquement les migrations versionnées, sans reset)
pnpm db:migrate:deploy

# Amorçage idempotent des 5 rôles, 14 catégories, paramètres par défaut et catalogue
pnpm db:seed
```

> **Interdiction absolue :** ne jamais exécuter `prisma migrate reset` ni `prisma db push --force-reset` sur une base de production.

---

## 3. Procédures de sauvegarde et de restauration

### Sauvegarde logique quotidienne (`pg_dump`)

```bash
mkdir -p backups
pg_dump "$DATABASE_URL" --format=custom --no-owner --no-privileges \
  -f "backups/zapata_shop_$(date +%Y%m%d_%H%M%S).dump"
```

### Vérification d'une sauvegarde

```bash
pg_restore --list backups/zapata_shop_YYYYMMDD_HHMMSS.dump | head -n 30
```

### Restauration complète sur une base cible

```bash
# 1. Créer une base propre (ou basculer vers une base de reprise)
createdb zapata_shop_restore

# 2. Restaurer le dump
pg_restore --no-owner --no-privileges --dbname="postgresql://user:pass@host:5432/zapata_shop_restore" \
  backups/zapata_shop_YYYYMMDD_HHMMSS.dump

# 3. Vérifier l'état des migrations
DATABASE_URL="postgresql://user:pass@host:5432/zapata_shop_restore" pnpm prisma migrate status
```

---

## 4. Création sécurisée du premier compte Propriétaire (`OWNER`)

Aucun mot de passe administrateur par défaut n'est codé en dur. Pour initialiser le compte `OWNER` lors de l'amorçage :

```bash
SEED_OWNER_EMAIL="owner@votredomaine.cm" \
SEED_OWNER_PASSWORD="UnMotDePasseFort123!" \
pnpm db:seed
```
