# How to Deploy This Application

This is a Next.js application configured for Firebase App Hosting. Follow these steps to deploy it.

## Prerequisites

- You have a Firebase account. If not, create one at [firebase.google.com](https://firebase.google.com).
- You have [Node.js](https://nodejs.org/) installed on your local machine.

## Step-by-Step Deployment

### 1. Install the Firebase CLI

If you don't have the Firebase Command Line Interface (CLI) installed, open your terminal and run this command:

```bash
npm install -g firebase-tools
```

### 2. Log in to Firebase

In your terminal, run the following command to log in to your Firebase account. This will open a new browser window for you to authenticate.

```bash
firebase login
```

### 3. Initialize Firebase App Hosting

In your project's root directory (where `package.json` is located), run the following command:

```bash
firebase init apphosting
```

The CLI will guide you through a few prompts:
- It may ask you to select a Firebase project. You can choose an existing one or create a new one directly from the CLI.
- It will detect that you have a Next.js project and configure the deployment for you.

This will create `firebase.json` and `.firebaserc` files in your project, which configure it for Firebase.

### 4. Deploy Your Application

Finally, deploy your app by running:

```bash
firebase deploy
```

This command will:
1. Build your Next.js application for production.
2. Upload the build to Firebase.
3. Deploy it to Firebase App Hosting.

Once the deployment is complete, the CLI will output the URL where your live application is hosted. It will look something like `https://your-project-id.web.app`.

That's it! Your application is now live.