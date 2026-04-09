# SwiftCart Start Guide

## Important

You can now work from this single folder:

- `C:\Users\CHINMAYI\OneDrive\Documents\swiftcart-storefront`

Inside it, you now have:

- Frontend: `src`
- Backend: `backend`

## Easiest way to open in VS Code

You can now simply open this folder directly:

`C:\Users\CHINMAYI\OneDrive\Documents\swiftcart-storefront`

Or open this workspace file:

`C:\Users\CHINMAYI\OneDrive\Documents\swiftcart-storefront\swiftcart-fullstack.code-workspace`

## If you want to open manually

1. Open VS Code
2. Click `File` -> `Open Workspace from File...`
3. Choose `swiftcart-fullstack.code-workspace`

## Run backend

Open a terminal in the `backend` folder and run:

```powershell
cd "C:\Users\CHINMAYI\OneDrive\Documents\swiftcart-storefront\backend"
python manage.py runserver
```

## Run frontend

Open a second terminal in the frontend folder and run:

```powershell
cd "C:\Users\CHINMAYI\OneDrive\Documents\swiftcart-storefront"
npm run dev
```

## Open in browser

Use the URL shown by Vite, usually:

`http://localhost:4176`

## Note

The backend source is now inside this same folder at:

`C:\Users\CHINMAYI\OneDrive\Documents\swiftcart-storefront\backend`

The `manage.py` there is configured to fall back to the original working Python package cache if a package is missing locally.
