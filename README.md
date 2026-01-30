# Imagine India 🇮🇳✨

> **Motto: "Reimagining the Possible"**  
> An art project visualizing a cleaner, greener, and more organized urban future.

## 📖 About

**Imagine India** is a collaborative visionary art project. It enables citizens to upload photos of chaotic urban spaces and uses AI to paint a picture of **"what could be."**

This is not a complaint portal or an enforcement tool. It is a **digital canvas** for civic imagination.
*   **The Vision:** To spark hope and conversation by showing the hidden potential in our everyday streets.
*   **The Medium:** AI-assisted restoration that respects the geometry of the city while applying a layer of care, order, and beauty.

**The Goal:** To move from "apathy" to "artistic visualization," creating a shared dream of India's urban landscape.

---

## 🌎 Join the Movement

| Platform | Handle/Link |
| :--- | :--- |
| **GitHub** | [Source Code](https://github.com/mehulbhardwaj/civicMirror) 💻 |
| **Reddit** | [r/ImagineIndia](https://reddit.com/r/imagineindia) 🇮🇳 |
| **Twitter/X** | `@ImagineIndiaAI` (Coming Soon) |

## �️ System Behavior Contract (Non-Negotiable)

*To prevent scope creep and hallucinations, the system must adhere to these rules:*

1.  **Preserve Geometry:** Never alter the structure of buildings, road layouts, or time of day.
2.  **Maintenance Only:** Only simulate cleaning, repairing, and organizing. Do not "redevelop."
3.  **Realism > Aesthetics:** A patched road is better than a gold-plated road.
4.  **Privacy First:** Reject private interiors. Blur faces.
5.  **Neutral Tone:** Output text must be observational and constructive, never political.

---

## �🏗️ Architecture (The Lean Stack)

We use a serverless, "monolithic" approach for speed and simplicity.

*   **Frontend:** [Next.js](https://nextjs.org/) (PWA) - Hosted on Firebase.
    *   *Why Next.js?* We need Server-Side Rendering (SSR) to generate dynamic Open Graph (OG) images for Twitter/Reddit cards, making every "Before/After" result perfectly shareable.
*   **Backend:** [Firebase](https://firebase.google.com/) (Firestore, Auth, Storage, Cloud Functions).
*   **AI Logic (The Curator):** **Gemini 3.0 Flash** - Analyzes uploads to identify maintenance issues and validates safety/privacy.
*   **AI Vision (Vision AI):** **Gemini 2.5 Flash ("Nano Banana")** - Performs the conversational image editing.

---

## 🔌 API & Data Contracts

### 1. Upload
`POST /api/upload`
*   **Input:** `{ "image_file": [Binary], "location_tag": "string" }`
*   **Output:** `{ "upload_id": "uuid", "status": "pending_safety_check" }`

### 2. Analysis (The Curator)
*Internal Function Call*
*   **Input:** `{ "upload_id": "uuid", "image_url": "gs://..." }`
*   **Output:** 
    *   `inspector_notes`: "Identified garbage pile and broken footpath."
    *   `edit_prompt`: "Remove trash bags on left curb; patch pothole center road..."
    *   `is_private_property`: `false`

### 3. Image Repair (Vision AI)
*Internal Function Call*
*   **Input:** 
    *   `image_url`: "..."
    *   `edit_prompt`: "..." (from Inspector)
    *   `negative_prompt`: "futuristic, cyberpunk, luxury materials, glass skyscrapers, flying cars, solar punk, changes to building structure, architectural redesign."
    *   `style_suffix`: "...clean and green, civic compliance, well-marked roads, clear footpaths, organized traffic, construction dust covered, photorealistic."
*   **Output:** `{ "repaired_image_url": "gs://..." }`

### 4. Result Fetch
`GET /api/result/{upload_id}`
*   **Output:** 
    *   `status`: `processing | completed | rejected`
    *   `before_url`: "..."
    *   `after_url`: "..."
    *   `caption`: "This maintenance visualization shows the impact of waste removal and footpath repairs."

---

## 📣 Social Bot Integration (Phase 2)

Civic Mirror is designed to live where the conversation happens: **X (Twitter)** and **Reddit**.

### 🐦 Twitter (X) Bot
*   **Handle:** `@ImagineIndiaAI` (Proposed)
*   **Mechanism:** account activity API / Webhooks.
*   **Flow:**
    1.  User tweets an image and mentions `@CivicMirrorFix`.
    2.  Twitter API sends payload to `api/webhooks/twitter`.
    3.  System processes image (same pipeline as web).
    4.  System replies to the tweet with the "After" image and constructive caption.
    5.  **Strict Rule:** Bot only replies when tagged. Never unsolicited.

### 🤖 Reddit Bot
*   **Communities:** r/UrbanPlanning, r/CityPorn, Local City Subreddits (with permission).
*   **Mechanism:** PRAW (Python Reddit API Wrapper) running on a scheduled Cloud Function or Worker.
*   **Flow:**
    1.  Bot monitors mentions `u/CivicMirrorBot`.
    2.  Fetches image -> Processes -> Replies with Imgur/Firebase link to result.

---

## 💻 Getting Started

### Prerequisites

*   **Node.js** (v18 or higher)
*   **npm** or **yarn**
*   **Firebase CLI**: `npm install -g firebase-tools`
*   **Google Cloud Project** with Vertex AI / Gemini API enabled.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/mehulbhardwaj/civicMirror.git
    cd civicMirror
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Setup:**
    Create a `.env.local` file in the root directory:
    ```env
    NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
    FIREBASE_CLIENT_EMAIL=your_service_account_email
    FIREBASE_PRIVATE_KEY=your_service_account_private_key
    GOOGLE_GEN_AI_KEY=your_gemini_api_key
    TWITTER_API_KEY=your_twitter_key
    TWITTER_API_SECRET=your_twitter_secret
    REDDIT_CLIENT_ID=your_reddit_client_id
    REDDIT_CLIENT_SECRET=your_reddit_client_secret
    ```

4.  **Run Locally:**
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) with your browser.

---

## 🤝 Contributing

We welcome contributions that help us make cities cleaner and greener!

1.  **Fork** the project.
2.  **Create** your feature branch (`git checkout -b feature/AmazingFeature`).
3.  **Commit** your changes (`git commit -m 'Add some AmazingFeature'`).
4.  **Push** to the branch (`git push origin feature/AmazingFeature`).
5.  **Open** a Pull Request.

**Important:** Please read our [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) to understand the "System Behavior Contract"—we strictly enforce realism and neutrality in all AI prompts.

---

## 📄 License
[MIT](LICENSE)
