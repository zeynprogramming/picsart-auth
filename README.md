# Picsart Academy – Authentication App

Frontend (HTML/CSS/JS) + Backend (Node.js / Express) + PostgreSQL։
Backend-ը ինքն է մատուցում frontend-ը, ուստի բացվում է մեկ հասցեով՝ **http://localhost:3001**

## Տարբերակ 1 (խորհուրդ է տրվում). Docker-ով, 1 հրամանով

Պահանջվում է միայն [Docker Desktop](https://www.docker.com/products/docker-desktop/):

```bash
git clone <repo-url>
cd picsart-auth
docker compose up --build
```

Բացել բրաուզերում՝ http://localhost:3001

- PostgreSQL-ը, աղյուսակները (`db/init.sql`) և backend-ը ստեղծվում են ավտոմատ, ոչինչ տեղադրել/կարգավորել պետք չէ։
- Կանգնեցնել՝ `Ctrl+C`, կամ `docker compose down`
- Բազան զրոյից մաքրել՝ `docker compose down -v`

## Տարբերակ 2. Առանց Docker-ի

Պահանջվում է Node.js 20+ և PostgreSQL 14+։

1. Ստեղծել բազան և օգտատերը.
   ```sql
   CREATE USER picsart_user WITH PASSWORD 'your_password';
   CREATE DATABASE picsart_auth OWNER picsart_user;
   ```
2. ```bash
   cd backend
   cp .env.example .env     # Windows: copy .env.example .env
   # բացել .env-ը և լրացնել DB_PASSWORD, JWT_SECRET
   npm install
   npm start
   ```
   (`users` աղյուսակը ստեղծվում է ավտոմատ սերվերի գործարկման ժամանակ։)
3. Բացել http://localhost:3001

## API

| Method | Path | Նկարագրություն |
|---|---|---|
| POST | `/api/auth/register` | Գրանցում (fullName, email, password ≥ 8) |
| POST | `/api/auth/login` | Մուտք (JWT՝ HttpOnly cookie-ում, 1 ժ) |
| POST | `/api/auth/logout` | Ելք |
| GET | `/api/auth/profile` | Պրոֆիլ (պաշտպանված) |
| PATCH | `/api/auth/profile` | Անվան փոփոխում |
| PATCH | `/api/auth/password` | Գաղտնաբառի փոփոխում |
| DELETE | `/api/auth/account` | Հաշվի ջնջում |
| GET | `/api/health` | Սերվերի կարգավիճակ |

## Կառուցվածք

```
frontend/   index.html, style.css, script.js
backend/    server.js, db.js, package.json, .env.example
db/         init.sql  (users աղյուսակի սխեմա)
Dockerfile, docker-compose.yml
```
