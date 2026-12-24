# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
```text
HealthSphere AI/
├── backend/
│   ├── App/
│   │   ├── Chatbot/
│   │   │   ├── __init__.py
│   │   │   ├── config.py
│   │   │   ├── models.py
│   │   │   ├── prompts.py
│   │   │   ├── routes.py
│   │   │   ├── service.py
│   │   │   └── utils.py
│   │   ├── models/
│   │   ├── Routes/
│   │   │   └── disease_prediction.py
│   │   ├── Services/
│   │   ├── utils/
│   │   │   ├── config.py
│   │   │   └── main.py
│   │   ├── XRay/
│   │   │   ├── __init__.py
│   │   │   ├── routes.py
│   │   │   └── service.py
│   │   └── __init__.py
│   ├── venv/
│   ├── .env
│   ├── main.py
│   └── requirements.txt
├── frontend/
|   ├── public/
|   ├── src/
|   │   ├── assets/
|   │   ├── components/
|   │   │   ├── AICore.jsx
|   │   │   ├── AICoreDashboard.jsx
|   |   |   ├── AppointmentModal.jsx
|   |   |   ├── Background.jsx
|   │   │   ├── BackgroundAnimation.jsx
|   │   │   ├── DashboardNavbar.jsx
|   |   |   ├── DoctorCard.jsx
|   |   |   ├── DoctorFilters.jsx
|   |   |   ├── DoctorProfile.jsx
|   │   │   ├── FeatureCard.jsx
|   │   │   ├── PageTransition.jsx
|   |   |   ├── ProtectedRoute.jsx
|   │   │   ├── RecommendedDoctores
|   │   │   └── TransitionOverlay.jsx
|   │   ├── context/
|   │   │   ├── AuthContext.jsx
|   │   │   └── ThemeContext.jsx
|   │   ├── firebase/
|   │   │   └── firebase.jsx
|   │   ├── layouts/
|   │   │   ├── DashboardLayout.jsx
|   │   │   └── MainLayout.jsx
|   │   ├── pages/
|   │   │   ├── Chatbot.jsx
|   │   │   ├── Dashboard.jsx
|   │   │   ├── DoctorRecommendation.jsx
|   │   │   ├── LandingPage.jsx
|   │   │   ├── Login.jsx
|   │   │   ├── MedicineRecommendation.jsx
|   │   │   ├── NotFound.jsx
|   │   │   ├── Profile.jsx
|   │   │   ├── Register.jsx
|   │   │   ├── ReportAnalysis.jsx
|   │   │   ├── Settings.jsx
|   │   │   ├── SkinDisease.jsx
|   │   │   ├── SymptomPrediction.jsx
|   │   │   ├── Symptoms.jsx
|   │   │   └── XrayAnalysis.jsx
|   │   ├── services/
|   │   │   ├── api.js
|   │   │   ├── authService.js
|   │   │   └── predictionService.js
|   │   ├── styles/
|   │   │   │   ├── auth.css
|   │   │   │   ├── chatbot.css
|   │   │   │   ├── dashboardHome.css
|   │   │   │   ├── global.css
|   │   │   │   ├── landing.css
|   │   │   │   ├── login.css
|   │   │   │   ├── responsive.css
|   │   │   │   ├── symptomPrediction.css
|   │   │   │   ├── symptoms.css
|   │   │   │   ├── transition.css
|   │   │   │   └── XrayAnalysis.css
|   │   ├── utils/
|   │   ├── App.jsx
|   │   ├── index.css
|   │   └── main.jsx
|   ├── .gitignore
|   ├── eslint.config.js
|   ├── index.html
|   ├── package-lock.json
|   ├── package.json
|   ├── README.md
└──-└── vite.config.js
```