# Invitation de mariage — plusieurs mariages, un seul squelette

Un seul code (`index.html`, `styles.css`, `script.js`) et un dossier par mariage.

```
invitation-mariage/
├── index.html
├── styles.css
├── script.js
└── clients/
    ├── amani-joelle/   (data.json + images/)
    ├── paul-sarah/     (data.json + images/)
    ├── david-esther/   (data.json + images/)
    └── client-004/     (modèle vide à copier)
```

## Les liens

```
?m=amani-joelle
?m=amani-joelle&nom=Marie%20Dupont&table=5
```

`m` = nom du dossier du mariage. `nom` et `table` (facultatifs) personnalisent l’invitation d’un invité.
Sans `?m=`, la page affiche « Lien incomplet ».

## Ajouter un mariage

1. Copie le dossier `clients/client-004` et renomme-le (lettres minuscules, chiffres, tirets : `jean-ruth`).
2. Modifie son `data.json`.
3. Mets ses photos dans son dossier `images/`.
4. Son lien : `?m=jean-ruth`.

Le code ne change jamais.

## Champs de `data.json`

| Champ | Description |
|-------|-------------|
| `initiales` | Sur le sceau de cire (`"A&J"`) |
| `n1`, `n2` | Prénoms |
| `accroche` | Texte sur l’enveloppe |
| `intro` | Phrase d’introduction |
| `date`, `heure` | Jour et heure (texte libre) |
| `lieu`, `adresse` | Lieu de la cérémonie |
| `message` | Message aux invités |
| `programme` | `[["14:00", "Accueil"], …]` |
| `histoire` | `[["2019", "Titre", "Texte"], …]` |
| `dresscode`, `couleurs` | Tenue + pastilles (hex) |
| `cadeau` | Texte sur les cadeaux |
| `papier`, `sceau` | Texture de l’enveloppe / image du sceau (facultatifs) |
| `fonds` | Photo(s) d’arrière-plan : 1 = fond fixe, plusieurs = diaporama |
| `galerie` | Photos de la grille « Nos photos » |

**Chemins des photos** : relatifs au dossier du mariage. Dans `clients/amani-joelle/data.json`, écris `"images/mariage1.jpg"`, et le fichier est dans `clients/amani-joelle/images/mariage1.jpg`.

## Lancer

Clic droit sur `index.html` dans VS Code → **Open with Live Server**, puis ajoute `?m=amani-joelle` à l’adresse (le double-clic ne fonctionne pas).

## Confidentialité

Sur un site public, quelqu’un qui devine le nom d’un dossier peut ouvrir cette invitation. Pour limiter le risque, ajoute un suffixe difficile à deviner au nom du dossier (`amani-joelle-7k3p`).
