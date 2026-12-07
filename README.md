# 🩺 AAkriti – Medical Visualization & Doctor Platform

**AAkriti** is a full-stack medical visualization platform designed to help doctors explore medical conditions through interactive 3D models, wireframe visualizations and Augmented Reality (AR).

The platform combines mobile technology, AI-powered assistance and immersive 3D visualization to create an interactive medical learning and reference experience.

It consists of three major workspaces: a React Native mobile application, an Express.js backend and a web-based admin dashboard.

---

## 🌟 Key Features

### 📱 1. Mobile Application
- Doctor registration and secure login using JWT authentication.
- Doctor profile management and profile photo upload.
- Medical case exploration with categorized conditions.
- X-Ray, MRI, CT Scan and organ visualization sections.
- Search functionality and medical category filters.
- Multilingual support for English, Hindi and Marathi.
- Interactive chatbot powered by Groq AI.
- Medical information with descriptions, prevention methods and health tips.

### 🧬 2. 3D Medical Visualization
- Interactive 3D medical models using Three.js.
- GLB model rendering.
- Wireframe visualization for understanding internal structures.
- Expandable medical image and model views.
- Download and share visualization images.

### 🥽 3. Augmented Reality (AR)
- Marker-based AR using MindAR.
- Real-time camera-based marker tracking.
- 3D medical model rendering over detected markers.
- Interactive model manipulation:
  - Pinch-to-zoom
  - Drag-to-rotate
  - Recenter controls
- Full-screen camera-based AR experience.

### 🖥️ 4. Admin Dashboard
- Dedicated admin authentication.
- Protected dashboard access.
- View registered doctors.
- Review doctor registration details.
- Verify and approve doctor accounts.

### ⚙️ 5. Backend & Cloud Services
- RESTful APIs using Express.js.
- MongoDB database integration.
- JWT-based authentication.
- Doctor profile management.
- Image and certificate upload support.
- Cloudinary integration for media storage.
- Default admin account initialization.

---

## 🏗️ Project Architecture

```text
                    AAKRITI PLATFORM
                           |
          +----------------+----------------+
          |                |                |
     MOBILE APP        BACKEND API      ADMIN PANEL
      (Expo)           (Express.js)       (React)
          |                |                |
          |                |                |
     React Native      REST APIs        Admin Dashboard
     Expo Router       Authentication   Doctor Verification
     Three.js          MongoDB          Account Approval
     MindAR            Cloudinary
     Groq AI
          |                |
          +-------+--------+
                  |
             MongoDB Database
                  |
              Cloudinary
```

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Mobile Application | React Native, Expo SDK 58, React 19 |
| Navigation | Expo Router |
| Frontend | JavaScript, React Native |
| 3D Visualization | Three.js, GLB Models |
| Augmented Reality | MindAR, Three.js |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB |
| Authentication | JWT, AsyncStorage |
| AI Integration | Groq API, Llama 3.1 |
| Media Storage | Cloudinary |
| File Upload | Multer |
| Admin Dashboard | React 19, Vite |
| Localization | English, Hindi, Marathi |

---

## 📂 Project Structure

```text
AAKRITI/
│
├── AAKRITI/                    # React Native Mobile Application
│   │
│   ├── app/
│   │   ├── (auth)/             # Login and Registration
│   │   ├── (tabs)/             # Main Application Screens
│   │   ├── disease/            # Medical Case Details
│   │   └── index.jsx           # Application Entry
│   │
│   ├── components/
│   │   ├── ARViewer.jsx        # AR Visualization
│   │   ├── AppHeader.jsx       # Shared Application Header
│   │   └── ModelViewer.jsx     # 3D Model Viewer
│   │
│   ├── ar-web/
│   │   └── index.html          # MindAR Web Experience
│   │
│   ├── i18n/                   # Language Translations
│   ├── assets/                 # Images and Application Assets
│   ├── models.js               # Medical 3D Model Data
│   ├── app.json
│   └── package.json
│
├── backend/                    # Express.js Backend
│   │
│   ├── config/                 # Database and Cloudinary Config
│   ├── controllers/            # Application Controllers
│   ├── middleware/             # Authentication Middleware
│   ├── models/                 # MongoDB Models
│   ├── routes/                  # API Routes
│   ├── server.js
│   └── package.json
│
├── admin-panel/                # React Admin Dashboard
│   │
│   ├── src/
│   ├── public/
│   ├── App.jsx
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB
- Expo Go
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Nipanepiyush/AAKRITI.git

cd AAKRITI
```

### 2. Setup Backend

```bash
cd backend

npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

GROQ_API_KEY=your_groq_api_key
```

Configure the environment variables according to your backend implementation.

Start the backend:

```bash
npm run dev
```

### 3. Setup Mobile Application

Open another terminal:

```bash
cd AAKRITI

npm install

npx expo start
```

Scan the QR code using Expo Go or run the application using an available emulator.

### 4. Setup Admin Panel

Open another terminal:

```bash
cd admin-panel

npm install

npm run dev
```

Open the local URL displayed in your terminal to access the admin dashboard.

---

## 🔐 Environment Variables

Never upload your actual API keys, database credentials or JWT secrets to GitHub.

Make sure your `.env` files are included in `.gitignore`.

Use `.env.example` to provide sample environment variable names without exposing credentials.

---

## 🎯 Project Objectives

- Make medical visualization more interactive and accessible.
- Help doctors explore medical conditions through 3D models.
- Introduce Augmented Reality into medical visualization.
- Provide AI-powered assistance for medical information.
- Simplify doctor registration and verification.
- Support multilingual access for a wider audience.

---

## 🔮 Future Scope

- Advanced AR-based medical learning experiences.
- More detailed and interactive 3D anatomical models.
- Expanded medical case library.
- Improved AI-powered medical assistance.
- Additional regional language support.
- Enhanced doctor collaboration features.

---

## 👨‍💻 Development Team

**AAkriti – Medical Visualization & Doctor Platform**

Developed as a technology-driven project integrating mobile application development, AI, 3D visualization and Augmented Reality.

---

## 📄 License

This project is developed for educational and research purposes. Licensing and usage permissions can be defined according to the project's distribution requirements.
