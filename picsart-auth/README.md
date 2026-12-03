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

Բոլոր դաշտերի անունները **snake_case** են և համընկնում են DB-ի սյուների հետ (`full_name`, `email`, `password`, `created_at`...)։

| Method | Path | Մարմին (JSON) | Նկարագրություն | Պաշտպանված |
|---|---|---|---|---|
| POST | `/api/auth/register` | `full_name`, `email`, `password` (≥ 8 նիշ) | Գրանցում | — |
| POST | `/api/auth/login` | `email`, `password` | Մուտք (JWT՝ HttpOnly cookie-ում, 1 ժամ) | — |
| POST | `/api/auth/logout` | — | Ելք | — |
| GET | `/api/auth/profile` | — | Իմ պրոֆիլը | ✔ |
| PATCH | `/api/auth/profile` | `full_name` | Անվան փոփոխում | ✔ |
| PATCH | `/api/auth/password` | `current_password`, `new_password` | Գաղտնաբառի փոփոխում | ✔ |
| DELETE | `/api/auth/account` | `password` | Հաշվի ջնջում | ✔ |
| GET | `/api/users/:id` | — | Օգտատիրոջ տվյալները ըստ id-ի | ✔ |
| GET | `/api/health` | — | Սերվերի և բազայի կարգավիճակ | — |

### GET `/api/users/:id`

Վերադարձնում է `id`, `full_name`, `email`, `created_at` (գաղտնաբառը երբեք չի վերադարձվում)։ Պահանջում է մուտք։

| Կարգավիճակ | Երբ |
|---|---|
| `200` | Օգտատերը գտնվեց |
| `400` | `id`-ն դրական ամբողջ թիվ չէ (օր.՝ `abc`, `0`, `-1`) |
| `401` | Մուտք չի կատարվել կամ token-ը անվավեր է |
| `404` | Այդ `id`-ով օգտատեր չկա |

Փորձարկում տերմինալից (cookie-ն պահվում է `cookies.txt` ֆայլում).

```bash
# 1. Գրանցում
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"full_name":"Ani Petrosyan","email":"ani@test.com","password":"password123"}'

# 2. Մուտք (պահում ենք cookie-ն)
curl -c cookies.txt -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ani@test.com","password":"password123"}'

# 3. Օգտատեր ըստ id-ի (օգտագործում ենք cookie-ն)
curl -b cookies.txt http://localhost:3001/api/users/1
```

Պատասխան.
```json
{ "message": "User found", "user": { "id": 1, "full_name": "Ani Petrosyan", "email": "ani@test.com", "created_at": "2026-12-03T12:00:00.000Z" } }
```

> Windows PowerShell-ում `curl`-ը այլ հրաման է. օգտագործիր `curl.exe`, կամ փորձիր Postman-ով / Thunder Client-ով։

## Նախագծի կառուցվածք

```
picsart-auth/
├── frontend/                    index.html, style.css, script.js
├── backend/
│   ├── server.js                մուտքի կետ (բազայի սկզբնավորում + սերվերի գործարկում)
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── app.js               Express-ի կարգավորում (middleware-ներ, երթուղիներ)
│       ├── config/
│       │   ├── env.js           միջավայրի փոփոխականներ + ստուգում
│       │   └── database.js      PostgreSQL pool + initDb()
│       ├── routes/              URL-ները կապում են controller-ների հետ
│       ├── controllers/         հարցման մշակում (auth, users, health)
│       ├── repositories/        բոլոր SQL հարցումները (user.repository.js)
│       ├── middlewares/         authenticate (JWT), errorHandler
│       └── utils/               validators, token (JWT/cookie), HttpError
├── db/
│   └── init.sql                 students աղյուսակի սխեման
├── Dockerfile
├── docker-compose.yml
├── .env.example                 (Docker Compose-ի ընտրովի կարգավորումներ)
└── README.md
```

Հարցման ճանապարհը՝ `route → middleware (authenticate) → controller → repository → PostgreSQL`։
Սխալները controller-ներում `throw new HttpError(status, message)` են, և դրանք մեկ տեղում մշակվում են `errorHandler`-ում։

## Ուսուցչին ուղարկելու համար

- Ուղարկել **zip** (կամ GitHub հղում)՝ **առանց** `node_modules/` և **առանց** `.env` ֆայլերի. դրանք պետք չեն և պարունակում են գաղտնի տվյալներ։
- Ուսուցիչը պետք է միայն տեղադրի Docker Desktop և կատարի «Արագ սկիզբ» բաժնի քայլերը։
