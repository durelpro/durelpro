# ZAPATA SHOP — ARCHITECTURE BASE DE DONNÉES (PHASE 2)

**SGBD :** PostgreSQL 14+  
**ORM :** Prisma 6  
**Schéma source :** `prisma/schema.prisma`

---

## 1. Vue d'ensemble des 25+ modèles

| Domaine | Modèles | Garanties clés |
| --- | --- | --- |
| **Authentification & RBAC** | `Role`, `User`, `Account`, `Session`, `VerificationToken`, `PasswordResetToken` | 5 rôles (`OWNER`, `MANAGER`, `SUPPORT`, `COURIER`, `CUSTOMER`), mots de passe hachés bcrypt (coût 12), jetons de réinitialisation hachés SHA-256 à usage unique. |
| **Catalogue & Stock** | `ProductCategory`, `Product`, `ProductVariant`, `Inventory`, `ProductImage` | Catégories hiérarchiques extensibles, unicité `[productId, colorName, size]` et `sku`, stock 1-pour-1 avec vérification atomique anti-négatif, drapeau obligatoire `isAiGenerated`. |
| **Commerce & Paiements** | `Cart`, `CartItem`, `Address`, `Promotion`, `Order`, `OrderItem`, `Payment` | Montants stockés en entiers XAF (0 décimale), distinction explicite `PaymentMode` (`SANDBOX` / `PRODUCTION`), adresses adaptées au Cameroun (`city`, `neighborhood`, `landmark`). |
| **Engagement & Fidélité** | `Review`, `Wishlist`, `LoyaltyAccount`, `LoyaltyTransaction`, `Referral` | Clé d'idempotence `referenceKey @unique` contre les doubles récompenses fidélité, suivi de parrainage validé au premier achat. |
| **Livraison & Support** | `Delivery`, `Notification`, `Conversation`, `Message`, `StoreSettings`, `AuditLog` | `hasLiveGps` distingue explicitement le suivi d'étapes du GPS réel ; journalisation `AuditLog` des opérations sensibles. |

---

## 2. Démarrage local (développement sans droits root)

Une instance PostgreSQL 14 dédiée au développement est initialisable localement dans `.pgdata` (exclu de Git) sur le port `5433` :

```bash
/usr/lib/postgresql/14/bin/pg_ctl -D .pgdata -l /tmp/zapata-pg/postgres.log -o "-k /tmp/zapata-pg -p 5433" start
pnpm db:migrate
pnpm db:seed
```
