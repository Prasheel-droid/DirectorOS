# DirectorOS

A source implementation of the public DirectorOS prototype. It includes the landing page, eight-step private beta application, and invitation-only sign-in screen. The sign-in screen is a preview. Studio authentication and the authenticated filmmaking workspace require a separate implementation.

## Run locally

Install Node.js 22 or later, clone the repository, and run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Demo submissions are validated and acknowledged without being stored. Use fictional answers when testing. Run `npm run check` for JavaScript syntax checks.

## Deploy to Google Cloud Run

Run these commands from the repository root with the Google Cloud CLI installed and authenticated. Set the project and region to your Google Cloud project and deployment region. The project needs billing and a Firestore database in Native mode. Use your existing default Firestore database or create one in the Google Cloud console.

```sh
PROJECT_ID=your-google-cloud-project
REGION=asia-south1
SERVICE_ACCOUNT="directoros-run@${PROJECT_ID}.iam.gserviceaccount.com"

gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com firestore.googleapis.com --project "$PROJECT_ID"

gcloud iam service-accounts create directoros-run --display-name "DirectorOS Cloud Run" --project "$PROJECT_ID"

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member "serviceAccount:$SERVICE_ACCOUNT" \
  --role roles/datastore.user

gcloud run deploy directoros \
  --source . \
  --project "$PROJECT_ID" \
  --region "$REGION" \
  --service-account "$SERVICE_ACCOUNT" \
  --allow-unauthenticated
```

Reuse the service account if it already exists. The deployment uses the repository's Dockerfile. Cloud Run supplies the port and Google Cloud credentials automatically through the service account. Test the URL reported by Cloud Run before routing the existing studio domain to it.

Applications are stored in the `directorApplications` collection in the default Firestore database. The API validates the form on the server and deduplicates retries of identical submissions. Review applications in the Google Cloud console with an appropriately authorized account. The app does not send email. The public service accepts submissions without sign-in, so set up abuse controls and establish a retention policy before collecting real applications at scale.

## Source layout

- `public/index.html` and `public/style.css` define the landing page and responsive layouts.
- `public/app.mjs` and `public/schema.mjs` handle navigation, form state, and questionnaire fields.
- `server.mjs` serves the site, validates submissions, and writes approved-format applications to Firestore.
- `Dockerfile` builds the Cloud Run container.
