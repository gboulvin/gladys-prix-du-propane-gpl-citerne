# Prix du propane / GPL citerne

Coût d'un plein de citerne de propane (GPL) pour Antargaz, Primagaz et Butagaz, calculé à partir de barèmes au kg.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Prix du propane / GPL citerne** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur, puis créez l'appareil **Citerne GPL** depuis la liste des appareils de l'intégration.

## Configuration

- **Fournisseur** : Antargaz, Primagaz ou Butagaz.
- **Capacité de la citerne**, **niveau actuel** et **niveau visé** (85 % au maximum, limite légale).
- **URL du flux de prix** (facultatif, https) : un JSON du type `{"antargaz": 2.05, "primagaz": 1.98, "butagaz": 2.1}` en € par kg. Sans lui, un barème de référence indicatif est utilisé : renseignez-le, ou un **prix fixe au kg**, pour des chiffres réels. Si le flux échoue, le barème de référence est utilisé.
- **Intervalle de rafraîchissement** : 10 minutes minimum.

La masse est calculée avec une densité du propane de 0,51 kg/L. Les montants sont des estimations, pas un devis.

## Utilisation

L'appareil **Citerne GPL** expose trois valeurs : prix au kg, coût du plein prévu et coût d'un plein complet (historique conservé). Le bouton **Actualiser les prix maintenant** de la configuration les met à jour immédiatement.

## Scènes et tableaux de bord

- **Déclencheur** `Prix du propane modifié` : émis quand le prix au kg change entre deux lectures (variables : fournisseur, ancien et nouveau prix, coût du plein).
- **Action** `Actualiser les prix du propane` : lit le prix maintenant (sorties : prix au kg, coût du plein). Elle n'émet jamais le déclencheur elle-même.
- **Action** `Estimer le coût d'un plein` : coût entre deux niveaux (sorties : coût, masse en kg, prix au kg).
- **Widget** `Coût de la citerne GPL` : plein prévu, prix au kg, fournisseur, source du prix et bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-prix-du-propane-gpl-citerne/issues).
