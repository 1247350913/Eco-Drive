<div align="center">
   <img src="https://user-images.githubusercontent.com/103070104/218429330-babc6bde-d4e5-4867-85b9-c8d75dbecdc4.png" />
  <h3>Connect with nearby driven peers!</h3> 
</div>

Eco-Drive is a web-first mobile app that connects similar individuals to save the earth by reducing carbon emissions and traffic congestion. It allows users to find and join carpools with nearby individuals who have a similar commute, providing a convenient, cost-effective, and eco-friendly option to get to work or school. Switch the podcast or music for a work conversation with nearby peers, and foster a healthier local community.

<div align="center">
  <p>Check out the demo video below!</p>
  
https://user-images.githubusercontent.com/103070104/222848316-8e56c10d-824a-48f8-9132-59ad76b2adf2.mp4

</div>

<div align="center">
  <h2>Developer Resources</h2> 
</div>

Eco-Drive is currently a full-stack JavaScript application with a React frontend, an Express server, and a Mongo-backed data layer. The app supports authentication, route matching, rider/driver flows, reviews, and trip completion analytics.

## Tech Stack

- Frontend: React 18, React Router, Webpack, Babel
- Backend: Node.js, Express
- Data/Services: Mongoose, JWT auth, Nodemailer, DiceBear, Cloudflare R2 (S3-compatible)
- Testing: Jest, React Testing Library, Supertest

## Local Development

### Prerequisites

- Node.js 16.x (project expects `>=16.0.0 <17.0.0`)
- npm
- MongoDB Atlas cluster, database user, and network access configured

### Setup

1. Install dependencies:

```bash
npm install
```

2. Create your local environment file:

- Copy `config.example.js` as a reference and create `.env` in the project root.
- Add environment variables. Minimum required to boot server + database:

```dotenv
PORT=8085
MONGODB_URI=mongodb+srv://<dbUser>:<dbPassword>@<clusterHost>/<dbName>?retryWrites=true&w=majority&appName=EcoDrive-Cluster0
```

Recommended database name: `ecodrive`.

If your password includes reserved URL characters (`@`, `:`, `/`, `?`, `#`, `[`, `]`), URL-encode it.

The remaining API/mail keys are optional for initial boot, but required for their corresponding features:

- `GOOGLE_MAP_API_KEY`
- `GOOGLE_MAP_API_KEY_VIEWS`
- `GOOGLE_MAP_API_KEY_RIDER_LIST`
- `EMAIL`
- `WORD`

Optional for custom avatar uploads (Cloudflare R2 / S3-compatible storage):

- `R2_ENDPOINT`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET`
- `R2_PUBLIC_BASE_URL`
- `R2_REGION` (defaults to `auto`)

3. Start full development mode (backend + frontend watch):

```bash
npm run dev
```

4. Open the app in your browser:

- `http://localhost:8085`

## Port Behavior (Important)

- Default server port is `8085`.
- Development mode expects `8085` to be available.
- If `8085` is occupied, the server exits with `EADDRINUSE` so your project port mapping stays deterministic.

Notes:

- Keep `PORT=8085` in your `.env` for this project.
- If startup fails with `EADDRINUSE`, stop the other process bound to `8085` and restart.

## Useful Scripts

- `npm run dev` - run backend (`nodemon`) and frontend (`webpack --watch`) together
- `npm run start` - production build + start server
- `npm run start:dev` - start server with nodemon
- `npm run build:dev` - webpack development build in watch mode
- `npm run build:prod` - webpack production build
- `npm test` - run main test suite with coverage
- `npm run test:rr` - run ratings/reviews tests

## Atlas Checklist

- Create one cluster.
- Create a database user with at least `readWrite` on your app DB (for example `ecodrive`).
- Allow your current machine IP in Atlas Network Access.
- Use that user in `MONGODB_URI`.
- First successful write creates database/collections automatically if they do not exist.

## Google Maps Setup

The app uses Google Maps JavaScript API for displaying routes, directions, and place autocomplete. You need a Google Cloud API key to run locally.

### Steps

1. **Create a Google Cloud project** (or use an existing one):
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create a new project or select an existing one.

2. **Enable required APIs**:
   - In the Console, go to **APIs & Services > Library**.
   - Search for and enable:
     - **Maps JavaScript API** (for maps rendering and directions service)
     - **Places API** (for place autocomplete on rider/driver list screens)

3. **Create an API key**:
   - Go to **APIs & Services > Credentials**.
   - Click **Create Credentials > API Key**.
   - Copy the generated key.

4. **Restrict the key** (recommended for security):
   - In the API key details, click **Edit**.
   - Set **Application restrictions** to **HTTP referrers**.
   - Add these referrer patterns:
     - `http://localhost:8085/*`
     - `http://127.0.0.1:8085/*`
   - Under **API restrictions**, select **Restrict key** and choose Maps JavaScript API + Places API only.

5. **Add to `.env`**:
   ```dotenv
   GOOGLE_MAP_API_KEY_VIEWS=YOUR_API_KEY
   GOOGLE_MAP_API_KEY_RIDER_LIST=YOUR_API_KEY
   ```
   You can use the same key for both vars, or create separate keys for different usage quotas.

6. **Restart dev server**:
   ```bash
   npm run dev
   ```
   Hard refresh the browser (Ctrl+Shift+R) to reload the bundled env vars.

### Maps Features in the App

- **Driver View**: Displays upcoming trips and routes on a map with directions.
- **Rider List**: Shows available drivers and calculates travel routes/duration via Places autocomplete + Directions service.
- **Directions**: Uses `google.maps.DirectionsService` to compute optimal routes.

## Avatar Strategy

- Default avatars are deterministic DiceBear URLs generated from user seed values (no storage required).
- User records store avatar metadata in MongoDB (`type`, `style`, `seed`, `url`, `updatedAt`).
- Custom avatar uploads use `multer` + `sharp` and upload WebP images to Cloudflare R2/S3-compatible object storage.
- Upload API: `POST /api/users/me/avatar` with multipart field `avatar`.
- Reset API: `DELETE /api/users/me/avatar` to switch back to default avatar metadata.

## Project Structure (High Level)

- `client/src` - React app and feature components
- `server` - Express API routes and server bootstrap
- `database/controllers` - feature-specific data handlers
- `database/models` - Mongoose models
