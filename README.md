# Student CRUD (React + Vite) — Spring Boot Backend

## Setup Steps

1. **Extract/copy this folder**, then open terminal wahi pe.

2. **Install dependencies:**
   ```
   npm install
   ```

3. **`.env` file check karo** (already bana hua hai root me):
   ```
   VITE_API_BASE_URL=http://localhost:8080/api/students
   ```
   Agar backend ka port ya path alag hai to yahi change karna.

4. **Spring Boot backend chalu rakho** `http://localhost:8080` pe (CORS enable karna mat bhoolna backend me, warna browser block kar dega requests):
   ```java
   @CrossOrigin(origins = "http://localhost:5173")
   ```
   ye annotation apne Controller class pe laga do.

5. **Run frontend:**
   ```
   npm run dev
   ```
   Browser me `http://localhost:5173` khul jayega.

## Features / Methods Implemented

| Action | Method | Endpoint |
|---|---|---|
| Create Student | POST | `/api/students/create` |
| Update Student | PUT | `/api/students/update/{id}` |
| Hard Delete | DELETE | `/api/students/delete/{id}` |
| Soft Delete | PATCH | `/api/students/softDelete/{id}` |
| Get Single Student | GET | `/api/students/get/{id}` |
| Get All Students | GET | `/api/students/getAll` |

## Notes

- Sara CSS `src/App.jsx` ke andar hi `<style>` tag me manually likha gaya hai — koi separate `.css` file nahi hai.
- `.env` ka value sirf `VITE_...` prefix se hi Vite me accessible hota hai, isliye variable name `VITE_API_BASE_URL` rakha hai.
- Form khud create/update dono handle karta hai — jab "Edit" click karoge to wahi form update mode me switch ho jayega.
- Soft delete sirf `isActive` flag ko false karta hai (backend logic ke hisab se), row table me hi "Inactive" badge dikhayega.
- Hard delete se pehle confirm popup aayega kyunki ye permanent hai.
