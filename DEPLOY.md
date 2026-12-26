# Deploy
1. GitHub par push karo (.env nahi).
2. Render > New > Blueprint (render.yaml). MONGODB_URI daalo, CLIENT_URL me Vercel link.
3. client/vercel.json me YOUR-BACKEND ki jagah apna Render naam likho, push karo.
4. Vercel: Root `client`. VITE_API_URL **mat daalo** (purana ho to delete karo), warna login cookie kaam nahi karegi.
5. Backup: GitHub secrets MONGODB_URI aur BACKUP_PASSWORD.

Load balancer apne computer par: `docker compose up --build` (server/.env me JWT_SECRET chahiye).

Dhyan: SHOW_DEMO_OTP=true sirf demo ke liye. Millions of users ke liye paid servers, Redis, cloud image storage aur load testing chahiye.
