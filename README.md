# HappyPet.Web

HappyPet-ის ფრონტენდი — React + TypeScript + Vite.

## ტექნოლოგიები

- React 19 + TypeScript
- Vite
- React Router
- TanStack Query
- React Hook Form + Zod
- Tailwind CSS v4

## გაშვება

```bash
npm install
cp .env.example .env.local
npm run dev
```

დეველოპმენტის მისამართი: http://localhost:5173

`.env.local`:

```env
VITE_API_URL=https://localhost:7149
```

backend უნდა იყოს გაშვებული `https://localhost:7149`-ზე. თუ dev სერტიფიკატი არ არის
ნდობილი, ერთხელ გაუშვი:

```bash
dotnet dev-certs https --trust
```

## სკრიპტები

| ბრძანება | დანიშნულება |
| --- | --- |
| `npm run dev` | დეველოპმენტ სერვერი |
| `npm run build` | production build |
| `npm run preview` | build-ის ლოკალური preview |
| `npm run lint` | lint |

## მიმდინარე ფუნქციონალი

- რეგისტრაცია (client-side ვალიდაცია)
- ელ-ფოსტის ვერიფიკაცია OTP-ით + კოდის ხელახლა გაგზავნა
- პაროლის აღდგენა OTP-ით
- Login / Logout, access token მეხსიერებაში, refresh token HttpOnly cookie-ში
- ავტომატური refresh 401-ზე (single-flight)
- პროფილის ნახვა და რედაქტირება
- ცხოველების სია pagination-ით

## შემდეგი ეტაპი

- ცხოველის დამატება/რედაქტირება/წაშლა
- ფოტოების ატვირთვა
- ვაქცინაცია და შეხსენებები
- Marketplace, თავშესაფრები და ადოპცია
- QR / საჯარო პროფილი

## სტრუქტურა

```text
src/
  api/          # HTTP კლიენტი და endpoint-ები
  auth/         # AuthProvider / session
  components/   # Layout, ProtectedRoute, UI
  pages/        # გვერდები
  types/        # API ტიპები
```
