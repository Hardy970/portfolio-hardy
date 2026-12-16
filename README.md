# Portfolio de Hardy Adimou

Le dépôt réunit le site Angular dans `frontend/` et l’API Java Spring Boot dans `backend/`. Angular affiche le portfolio. Spring Boot enregistre le contenu, reçoit les messages et contrôle les accès à l’administration.

## Lancer en local

Pour lancer un nouveau clone, installe Node.js 24, npm, Java 21 et Maven.

Lance d’abord Spring Boot dans un terminal à la racine du dépôt.

```bash
./backend/run-local.sh
```

Le serveur écoute sur `http://127.0.0.1:8080`. Lance Angular dans un deuxième terminal.

```bash
cd frontend
npm ci
npm start
```

Ouvre [localhost:4200](http://localhost:4200). Le proxy d’Angular transmet `/api/**` à Spring Boot. Si Vite affiche `ECONNREFUSED 127.0.0.1:8080`, vérifie que le premier terminal est toujours actif et que Spring Boot a fini de démarrer.

En local, les pages lisent les projets et le profil dans la base via `GET /api/projects` et `GET /api/profile`. Les fichiers JSON servent à l’initialisation et au rendu de secours. Les modifications enregistrées dans l’administration apparaissent sur les pages publiques.

## Administration

Définis le mot de passe avant de démarrer le backend. Ces commandes se lancent sous Bash.

```bash
read -rsp 'Mot de passe administrateur : ' PORTFOLIO_ADMIN_PASSWORD
export PORTFOLIO_ADMIN_PASSWORD
printf '\n'
./backend/run-local.sh
```

L’identifiant est `admin` par défaut. Tu peux le personnaliser avec `PORTFOLIO_ADMIN_USERNAME`. Si le fichier local `backend/.tooling/admin-password` existe, le script utilise ce mot de passe en l’absence de la variable d’environnement. Ouvre ensuite [localhost:4200/admin](http://localhost:4200/admin) et connecte-toi.

- **Projets** permet d’ajouter, modifier ou supprimer les fiches, de régler leur ordre sur l’accueil, de changer leur lien GitHub et de gérer leurs images. La première image sert de couverture. Avec plusieurs images, la fiche les fait défiler toutes les cinq secondes. La photo par défaut s’affiche lorsque la liste est vide.
- **Profil** permet de modifier le nom, les textes d’accueil, le titre de l’onglet, le portrait, la photo de projet par défaut et les coordonnées publiques.
- **Messages** affiche les messages envoyés depuis le formulaire. L’API vérifie la session administrateur avant chaque modification et avant l’accès aux messages.

La base H2 se trouve dans `backend/data/`. Elle conserve les textes, les projets, les fichiers importés et les messages entre les redémarrages. Au premier lancement, Spring Boot initialise les fiches et le profil depuis les fichiers JSON de `frontend/src/app/data/`.

## Formulaire de contact

Le bouton **Envoyer** transmet le formulaire à Spring Boot. Le message est enregistré dans l’administration. Quand un serveur SMTP est configuré, Spring Boot envoie aussi une notification à `PORTFOLIO_MAIL_TO`, ou à l’adresse de contact du profil si cette variable est vide. En répondant à la notification, tu écris à l’adresse renseignée par le visiteur.

Un compte Gmail personnel peut servir à l’envoi. Active la validation en deux étapes, génère un mot de passe d’application Google et renseigne les valeurs dans **Northflank → Environment → Runtime variables**. [Mots de passe d’application Google](https://support.google.com/accounts/answer/185833?hl=fr) · [Paramètres SMTP Gmail](https://support.google.com/mail/answer/7104828?hl=fr)

| Variable | Valeur |
| --- | --- |
| `SPRING_MAIL_HOST` | `smtp.gmail.com` |
| `SPRING_MAIL_PORT` | `587` |
| `SPRING_MAIL_USERNAME` | L’adresse Gmail utilisée pour l’envoi |
| `SPRING_MAIL_PASSWORD` | Le mot de passe d’application Google |
| `SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH` | `true` |
| `SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE` | `true` |
| `SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_REQUIRED` | `true` |
| `PORTFOLIO_MAIL_TO` | L’adresse personnelle de réception, même si elle diffère de l’adresse publique |

## Tests et build

```bash
npm --prefix frontend test -- --watch=false
mvn -f backend/pom.xml test
npm --prefix frontend run build
mvn -f backend/pom.xml -Pfullstack package
```

Le profil Maven `fullstack` embarque le build Angular dans le JAR. Lance-le depuis `backend/`.

```bash
java -jar target/portfolio-backend-0.1.0.jar
```

Sur un domaine servi en HTTPS, configure `PORTFOLIO_SECURE_COOKIE=true`. Fais persister le dossier de données de Spring Boot entre les déploiements.

## Hébergement gratuit

### GitHub Pages et Northflank

Le [portfolio sur GitHub Pages](https://hardy970.github.io/portfolio-hardy/) affiche la navigation immédiatement et réserve la place du portrait et des projets pendant le chargement depuis Spring Boot sur Northflank. Les fichiers JSON servent de secours si l’API échoue. Le formulaire de contact envoie les messages à Spring Boot depuis la page Contact. Le lien **Administration** ouvre Northflank pour la connexion.

1. Pousse la branche `master` sur GitHub et attends que Northflank déploie le nouveau backend. Spring Boot autorise `https://hardy970.github.io` à lire le profil, les projets et les images importées, et à envoyer le formulaire de contact.
2. À la racine du dépôt, lance `npm --prefix frontend run deploy` pour publier Angular sur la branche `gh-pages`. Dans **Settings → Pages**, la source de publication est la racine de `gh-pages`.

Les modifications de contenu enregistrées dans l’administration apparaissent sur GitHub Pages au prochain chargement. Si l’adresse Northflank change, mets à jour [l’adresse de l’API pour GitHub Pages](frontend/src/app/config/api.github-pages.ts), puis republie le frontend.

La publication sur GitHub Pages ajoute le script Cloudflare Web Analytics avec [le jeton public de `hardy970.github.io`](frontend/scripts/add-web-analytics.mjs). Les statistiques se consultent dans le [tableau de bord Cloudflare](https://dash.cloudflare.com/?to=/:account/web-analytics).

### Déploiement du site complet

Le [Dockerfile](Dockerfile) assemble Angular et Spring Boot dans un seul service. Le site, l’API, le formulaire et l’administration fonctionnent aussi ensemble à l’adresse de ce service.

Le [Blueprint Render](render.yaml) prépare un service web gratuit dans la région de Francfort. Neon fournit la base PostgreSQL. Render met le service en veille après 15 minutes sans trafic et son système de fichiers est temporaire. PostgreSQL conserve les projets, les messages et les photos importées. [Offre gratuite Render](https://render.com/docs/free) · [Offre gratuite Neon](https://neon.com/docs/introduction/plans)

1. Crée un projet PostgreSQL sur Neon. Récupère l’hôte, le nom de la base et les identifiants dans **Connect**. [Connexion Java à Neon](https://neon.com/docs/guides/java)
2. Crée un **Blueprint** sur Render à partir du dépôt GitHub. Les variables demandées par `render.yaml` se renseignent dans Render.

   | Variable | Valeur |
   | --- | --- |
   | `PORTFOLIO_DB_URL` | `jdbc:postgresql://HOTE/BASE?sslmode=require&channelBinding=require` |
   | `PORTFOLIO_DB_USERNAME` | Le rôle PostgreSQL de Neon |
   | `PORTFOLIO_DB_PASSWORD` | Le mot de passe de ce rôle |
   | `PORTFOLIO_ADMIN_PASSWORD` | Le mot de passe du compte administrateur du site public |

3. Ouvre l’adresse `onrender.com` fournie par Render. Les pages, le formulaire et `/admin` y sont accessibles. La première visite après une mise en veille peut prendre plus de temps.

Une base Neon neuve démarre avec le contenu des fichiers JSON. Les modifications déjà enregistrées dans la base H2 locale nécessitent un transfert si tu veux les retrouver en ligne. Sur Render gratuit, les ports SMTP courants sont bloqués. Les messages du formulaire restent consultables dans l’administration. [Limites réseau de Render](https://render.com/docs/free#outbound-network-traffic)
