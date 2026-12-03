# Picsart Academy – Authentication App

Գրանցման / մուտքի հավելված՝ **Frontend** (HTML/CSS/JS) + **Backend** (Node.js, Express) + **PostgreSQL**։
Backend-ը ինքն է մատուցում frontend-ը, ուստի ամբողջ հավելվածը բացվում է մեկ հասցեով՝ **http://localhost:3001**

---

## Արագ սկիզբ (ուսուցչի / նոր օգտվողի համար)

Ամենապարզ ճանապարհը Docker-ն է. ոչ Node.js, ոչ PostgreSQL տեղադրել պետք չէ։

1. Տեղադրել և **գործարկել** [Docker Desktop](https://www.docker.com/products/docker-desktop/)-ը (Windows / macOS / Linux)։ Սպասել, մինչև ներքևում երևա «Docker is running»։
2. Բացել նախագծի թղթապանակը (zip-ը նախ **Extract** անել) և այդ թղթապանակում բացել տերմինալ.
   - **Windows:** թղթապանակում սեղմել հասցեի տողը, գրել `cmd`, Enter։
   - **macOS / Linux:** Terminal → `cd ճանապարհը/դեպի/picsart-auth`
3. Գործարկել.
   ```bash
   docker compose up --build
   ```
   Առաջին անգամ 2–5 րոպե է տևում (ներբեռնում է պատկերները)։
4. Երբ տերմինալում երևա `Server is running on http://localhost:3001`, բացել բրաուզերում՝ **http://localhost:3001**

Կանգնեցնել՝ `Ctrl+C` (կամ մյուս տերմինալից `docker compose down`)։

---

## Տարբերակ 1. Docker (խորհուրդ է տրվում)

| Գործողություն | Հրաման |
|---|---|
| Գործարկել (առաջին անգամ / կոդը փոխելուց հետո) | `docker compose up --build` |
| Գործարկել հետին պլանում | `docker compose up -d` |
| Տեսնել լոգերը | `docker compose logs -f app` |
| Կանգնեցնել (տվյալները մնում են) | `docker compose down` |
| Կանգնեցնել և **ջնջել բազան** | `docker compose down -v` |

Ի՞նչ է կատարվում ավտոմատ.
- Բարձրանում է PostgreSQL 16 կոնտեյներ (տվյալները պահվում են `pgdata` volume-ում)։
- Backend-ը սպասում է, մինչև բազան պատրաստ լինի, և ինքն է ստեղծում `students` աղյուսակը՝ `db/init.sql`-ից։
- Լռելյայն արժեքներով աշխատում է **առանց որևէ կարգավորման**։ Ըստ ցանկության՝ պատճենել `.env.example` → `.env` և փոխել գաղտնաբառերը։

> Եթե `.env`-ում փոխել եք `DB_PASSWORD`-ը արդեն գործարկված բազայից հետո, հին գաղտնաբառը մնում է volume-ում։ Լուծում՝ `docker compose down -v`, ապա նորից `up --build`։

---

## Տարբերակ 2. Առանց Docker-ի (տեղական)

Պահանջվում է՝ **Node.js 20+** և **PostgreSQL 14+**։

1. Ստեղծել բազան և օգտատերը (`psql`-ով կամ pgAdmin-ով).
   ```sql
   CREATE USER picsart_user WITH PASSWORD 'your_password';
   CREATE DATABASE picsart_auth OWNER picsart_user;
   ```
2. Կարգավորել backend-ը.
   ```bash
   cd backend
   cp .env.example .env          # Windows (cmd): copy .env.example .env
   ```
   Բացել `backend/.env`-ը և լրացնել `DB_PASSWORD` (նույնը, ինչ 1-ին քայլում) և `JWT_SECRET`։
   `JWT_SECRET` գեներացնելու համար.
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Տեղադրել կախվածությունները և գործարկել.
   ```bash
   npm install
   npm start          # կամ՝ npm run dev (ավտոմատ վերագործարկմամբ)
   ```
   `students` աղյուսակը ստեղծվում է ավտոմատ՝ սերվերի գործարկման ժամանակ (`db/init.sql`)։
4. Բացել **http://localhost:3001**

### Միջավայրի փոփոխականներ (`backend/.env`)

| Փոփոխական | Նկարագրություն | Լռելյայն |
|---|---|---|
| `PORT` | Սերվերի պորտ | `3001` |
| `DB_HOST` / `DB_PORT` | PostgreSQL-ի հասցեն | `localhost` / `5432` |
| `DB_NAME` / `DB_USER` / `DB_PASSWORD` | Բազայի տվյալներ | `picsart_auth` / `picsart_user` / — |
| `DATABASE_URL` | Այլընտրանք վերը նշվածներին (օր.՝ `postgres://user:pass@host:5432/db`) | — |
| `JWT_SECRET` | **Պարտադիր։** Token-ների ստորագրման գաղտնի բանալի | — |
| `COOKIE_SECURE` | `true` միայն HTTPS-ի դեպքում | `false` |

---

## Հաճախ հանդիպող խնդիրներ

| Սխալ / երևույթ | Պատճառ և լուծում |
|---|---|
| `Cannot connect to the Docker daemon` / `docker: command not found` | Docker Desktop-ը տեղադրված չէ կամ գործարկված չէ։ Բացել այն և սպասել, մինչև պատրաստ լինի։ |
| `port is already allocated` / `EADDRINUSE: 3001` | 3001 պորտը զբաղված է։ Փակել այն ծրագիրը, որը օգտագործում է այն, կամ `docker-compose.yml`-ում փոխել `"3001:3001"` → `"3002:3001"` և բացել `http://localhost:3002`։ |
| `JWT_SECRET is not set` | (Առանց Docker-ի) չեք ստեղծել `backend/.env`։ Տե՛ս «Տարբերակ 2», 2-րդ քայլ։ |
| `password authentication failed for user` | `.env`-ի `DB_PASSWORD`-ը չի համապատասխանում բազայի իրական գաղտնաբառին։ Docker-ում՝ `docker compose down -v`։ |
| `Waiting for database (n/30)` երկար ժամանակ | Բազան դեռ բարձրանում է, կամ (առանց Docker-ի) PostgreSQL-ը չի աշխատում / `DB_HOST`-ը սխալ է։ |
| Registration-ից հետո «Server error» | Նայել տերմինալի լոգը՝ այնտեղ կա իրական սխալը։ |
| Windows-ում `docker compose` չի գտնվում | Հին տարբերակներում փորձել `docker-compose up --build`։ |

---

## API

| Method | Path | Նկարագրություն | Պաշտպանված |
|---|---|---|---|
| POST | `/api/auth/register` | Գրանցում (`full_name`, `email`, `password` ≥ 8 նիշ) | — |
| POST | `/api/auth/login` | Մուտք (JWT՝ HttpOnly cookie-ում, 1 ժամ) | — |
| POST | `/api/auth/logout` | Ելք | — |
| GET | `/api/auth/profile` | Պրոֆիլի տվյալներ | ✔ |
| PATCH | `/api/auth/profile` | Անվան փոփոխում | ✔ |
| PATCH | `/api/auth/password` | Գաղտնաբառի փոփոխում | ✔ |
| DELETE | `/api/auth/account` | Հաշվի ջնջում | ✔ |
| GET | `/api/health` | Սերվերի կարգավիճակ | — |
| GET | `/api/db-test` | Բազայի կապի ստուգում | — |

## Նախագծի կառուցվածք

```
picsart-auth/
├── frontend/            index.html, style.css, script.js
├── backend/             server.js, db.js, package.json, .env.example
├── db/                  init.sql   (students աղյուսակի սխեման)
├── Dockerfile
├── docker-compose.yml
├── .env.example         (Docker Compose-ի ընտրովի կարգավորումներ)
└── README.md
```

## Ուսուցչին ուղարկելու համար

- Ուղարկել **zip** (կամ GitHub հղում)՝ **առանց** `node_modules/` և **առանց** `.env` ֆայլերի. դրանք պետք չեն և պարունակում են գաղտնի տվյալներ։
- Ուսուցիչը պետք է միայն տեղադրի Docker Desktop և կատարի «Արագ սկիզբ» բաժնի քայլերը։
