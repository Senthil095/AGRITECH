# Context and Project Scope

## What to build NOW (Frontend Only)
We are migrating the existing `frontend` HTML/CSS/JS files to a modern **React application** (using Vite). The primary goal is to recreate the UI with high-quality, modern design aesthetics (`frontend-design` skill styling) without connecting to the actual backend APIs.

### Scope for Now:
1. **React Setup**: Initialize a standard React application.
2. **Layout**: Implement a responsive Dashboard layout with a left sidebar navigation and a main content area.
3. **Pages**:
   - **Home**: Dashboard overview with feature cards.
   - **Disease Detection**: UI for uploading an image and showing a static/mocked result.
   - **Disease Risk Prediction**: Form/UI for entering data and seeing mocked risk prediction.
   - **Pest Risk Prediction**: UI for pest risk analysis.
   - **Fertilizer Recommendation**: UI for fertilizer advice based on inputs.
4. **Design Quality**: Apply vibrant colors, glassmorphism (if suitable), modern typography, and smooth animations to elevate the user experience.
5. **Localization/Chatbot**: Mock the language selector and AI chatbot buttons just visually for now.

## What to do LATER (Backend Integration)
Once the frontend UI is complete and approved, the following elements will be wired up to the actual backend (`backend/` and `ml_model/` folders):
- Image uploading and processing for actual Disease Detection.
- Real-time weather and crop analysis for Disease/Pest Risk Prediction.
- Dynamic data fetching for Fertilizer Recommendations.
- Real translation implementation.
- Real iframe injection for the external AI Chatbot.
