# Ankit Karodiya — Freelance Developer Portfolio

A React + Vite portfolio website with an embedded Google Forms project enquiry form.

## 1. Run locally

```bash
cd myportfolio
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## 2. Build for production

```bash
npm run build
npm run preview
```

## 3. Before publishing

Update these placeholders in `src/App.jsx`:
- GitHub profile link (`https://github.com/`)
- LinkedIn profile link (`https://www.linkedin.com/`)
- Add your preferred email address if you want a direct email link.

The Google Form is embedded in the Contact section using its `viewform?embedded=true` URL. Visitors can fill it without leaving your portfolio page. Google hosts and processes the form responses.

## 4. Publish with GitHub Pages

The simplest option for a Vite project is GitHub Pages using GitHub Actions.

1. Create a GitHub repository named `myportfolio`.
2. In `vite.config.js`, set `base: "/myportfolio/"` (included below).
3. Push the project to GitHub.
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment**, choose **GitHub Actions**.
6. Add the workflow below at `.github/workflows/deploy.yml`, commit and push.

If you use a custom repository name, update the `base` value to match it.

## 5. Git commands

```bash
git init
git add .
git commit -m "Create freelance developer portfolio"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/myportfolio.git
git push -u origin main
```
