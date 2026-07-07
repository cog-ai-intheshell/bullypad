# BULLY PAD

BULLY PAD est un keypad sonore AZERTY en HTML/CSS/JavaScript vanilla. Chaque touche du clavier peut déclencher un fichier audio, et plusieurs touches peuvent jouer en même temps.

## Fonctionnalités

- Clavier français AZERTY affiché à l'écran.
- Lecture d'un son tant que la touche est maintenue.
- Support de plusieurs touches appuyées simultanément.
- Arrêt avec fade-out doux au relâchement de la touche.
- Affichage des touches actives.
- Affichage des pistes en cours avec progression et temps restant.
- Fallback automatique entre `sound/` et `sounds/`.

## Ajouter Des Sons

Le dossier recommandé est `sound/`.

Chaque fichier doit être nommé avec l'identifiant de la touche :

```text
sound/a.mp3
sound/z.mp3
sound/e.mp3
sound/space.mp3
sound/enter.mp3
```

L'application cherche les fichiers dans cet ordre :

1. `sound/<touche>.mp3`
2. `sound/<touche>.MP3`
3. `sound/<touche>.mp`
4. `sounds/<touche>.mp3`
5. `sounds/<touche>.MP3`
6. `sounds/<touche>.mp`

Le dossier `sounds/` est donc conservé comme fallback pour les sons déjà présents.

## Exemples De Noms

| Touche affichée | Fichier attendu |
| --- | --- |
| A | `sound/a.mp3` |
| Z | `sound/z.mp3` |
| E | `sound/e.mp3` |
| R | `sound/r.mp3` |
| T | `sound/t.mp3` |
| Y | `sound/y.mp3` |
| U | `sound/u.mp3` |
| I | `sound/i.mp3` |
| O | `sound/o.mp3` |
| Espace | `sound/space.mp3` |
| Entrée | `sound/enter.mp3` |
| Retour | `sound/backspace.mp3` |

## Lancer En Local

Depuis le dossier du projet :

```bash
python3 -m http.server 5173
```

Puis ouvrir :

```text
http://localhost:5173
```

## Structure

```text
.
├── index.html
├── styles.css
├── app.js
├── sound/
└── sounds/
```

## Notes

- Les fichiers audio doivent être servis par un serveur local pour éviter les limitations du navigateur avec `file://`.
- Si une touche n'a pas de fichier audio correspondant, elle peut s'afficher comme fichier manquant.
- Pour changer la durée du fade-out, modifier `RELEASE_FADE_MS` dans `app.js`.
