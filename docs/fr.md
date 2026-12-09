# Freedompro

Accessoires domotiques Freedompro via le cloud : lampes, prises, volets, capteurs

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Freedompro** et cliquez sur **Installer**.
3. Attendez que le conteneur démarre : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration**, collez la **clé d'API** de votre compte Freedompro (disponible dans l'application mobile Freedompro) et enregistrez. **Tester la connexion** vérifie la clé. L'**intervalle de rafraîchissement** (facultatif) règle la fréquence de lecture des états (60 s minimum). L'intégration passe par le cloud Freedompro : elle exige une connexion internet et n'a pas de mode local.

## Utilisation

Dans l'onglet **Découverte**, ajoutez les accessoires de votre compte. Accessoires pris en charge : lampes (marche/arrêt, luminosité, teinte, saturation), prises et interrupteurs, volets (position) et capteurs (température, humidité, luminosité, mouvement, présence, ouverture porte/fenêtre, fumée). Les autres types d'accessoires sont ignorés. Les états des capteurs sont lus par interrogation du cloud : un changement peut mettre jusqu'à l'intervalle de rafraîchissement à apparaître.

## Scènes et tableaux de bord

- **Déclencheurs** : _Mouvement détecté_, _Fumée détectée_, _Porte ou fenêtre modifiée_ (avec le nouvel état), filtrables par capteur.
- **Actions** : _Rafraîchir les accessoires_ (renvoie le nombre mis à jour) et _Régler la position d'un volet_ (0 à 100).
- **Widget** _État de Freedompro_ : connexion au cloud, nombre d'accessoires et bouton de rafraîchissement.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-freedompro/issues).
