# Modul 7 — Cara Menjalankan

1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, lalu isi `DATABASE_URL` dan `AUTH_SECRET`
   (buat secret: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`).
   Prisma CLI membaca `.env`, jadi salin juga `DATABASE_URL` ke `.env` bila perlu.
3. `npx prisma generate` lalu `npx prisma migrate deploy` dan `npx prisma db seed` (bila DB belum siap)
4. Buat akun (PowerShell, password minimal 12 karakter):
   ```
   $env:ADMIN_PASSWORD="PasswordAdmin123!"
   $env:CUSTOMER_PASSWORD="PasswordCustomer123!"
   npm run seed:users
   Remove-Item Env:ADMIN_PASSWORD
   Remove-Item Env:CUSTOMER_PASSWORD
   ```
5. `npm run dev` lalu buka http://localhost:3000/login

Akun: `admin@umkm.local` (admin) dan `customer@umkm.local` (customer).
Jika menjalankan `npm run build && npm start` di localhost, tambahkan `AUTH_TRUST_HOST=true` ke `.env.local`.
