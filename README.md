# HM Tracker — Deployment Guide

Your personal half marathon training tracker. All data saves in your browser (localStorage).

---

## Files in this folder

```
hm-tracker/
├── index.html          ← entry point
├── package.json        ← project config
├── vite.config.js      ← build config
└── src/
    ├── main.jsx        ← mounts the app
    └── App.jsx         ← your full training plan + tracker
```

---

## Step 1 — Install Node.js (one time only)

Go to https://nodejs.org and download the **LTS** version. Install it.

To check it worked, open Terminal (Mac) or Command Prompt (Windows) and type:
```
node --version
```
You should see something like `v20.x.x`.

---

## Step 2 — Navigate into the project folder

First unzip the downloaded file. You need to get Terminal into the folder that contains `package.json`.

**Mac — easiest method:**
1. Unzip the file (double-click it in Finder)
2. Open Terminal
3. Type `cd ` (with a space after) — do NOT press Enter yet
4. Drag the `hm-tracker` folder from Finder into the Terminal window — it fills the path in automatically
5. Press Enter

**Mac — manual (if the folder unzipped into Downloads):**
```
cd ~/Downloads/hm-tracker
```
If you get "No such file or directory", the zip may have created a nested folder. Try:
```
cd ~/Downloads/hm-tracker/hm-tracker
```

**Windows (Command Prompt):**
```
cd %USERPROFILE%\Downloads\hm-tracker
```
If that fails, try:
```
cd %USERPROFILE%\Downloads\hm-tracker\hm-tracker
```

**To confirm you are in the right place**, type this and press Enter:
```
ls
```
(Mac) or `dir` (Windows). You should see `package.json` in the list. If you do, you're ready.

---

## Step 3 — Install dependencies

```
npm install
```
This downloads React and Vite (~30 seconds). It creates a `node_modules` folder — that's normal.

---

## Step 4 — Run it locally

```
npm run dev
```
Open your browser at **http://localhost:5173**

Your app is running. All completions save automatically in your browser.

---

## Step 5 — Deploy free on Vercel

### 5a. Create accounts (free)
- https://github.com → sign up
- https://vercel.com → sign up with GitHub

### 5b. Push your code to GitHub

In Terminal, inside the hm-tracker folder:
```
git init
git add .
git commit -m "Initial commit"
```

Then on GitHub:

1. Click **New repository**
2. Name it `hm-tracker`
3. Click **Create repository**
4. Copy the commands it shows under "push an existing repository" and paste them in Terminal

### 5c. Deploy on Vercel
1. Go to https://vercel.com/new
2. Click **Import** next to your `hm-tracker` repository
3. Leave all settings as default
4. Click **Deploy**

Done. In ~30 seconds you get a free URL like:
**https://hm-tracker-yourname.vercel.app**

Bookmark it on your phone. Open it like any website — no app store needed.

---

## Data & privacy

- All your completion data stays **only in your browser** (localStorage)
- Nothing is sent to any server
- If you clear your browser data, completions will reset
- To back up: open browser console → type `localStorage.getItem('hm-plan-completions')` → copy the result

---

## To add it to your phone home screen

**iPhone:** Open in Safari → Share button → "Add to Home Screen"  
**Android:** Open in Chrome → three dots menu → "Add to Home Screen"

It will look and feel like a native app.
