# MyStay

**MyStay** is a full-stack vacation rental and accommodation listing platform built with Node.js, Express, MongoDB Atlas, and EJS. Users can browse property listings, view detailed stay pages with locations and reviews, upload new listings with images via Cloudinary, and manage their own properties and reviews through secure session-based authentication.

🔗 **Live Demo:** [https://mystay-b8i4.onrender.com/listings](https://mystay-b8i4.onrender.com/listings)  
*(Note: Hosted on Render's free tier—the first load after 15 minutes of inactivity may take ~50–60 seconds to wake up.)*

---

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas & Mongoose
- **Frontend / Templating:** EJS, HTML5, CSS3, JavaScript
- **Authentication & Sessions:** Passport.js, `express-session`, `connect-mongo` (MongoDB-backed session store)
- **Image Hosting:** Cloudinary (for newly uploaded listing images)
- **Environment Management:** `dotenv`
- **Deployment:** Render (Web Service) & GitHub

---

## Features

- **Browse Listings:** View all available stays on the main listings page with images, pricing, and location details.
- **Listing Details:** Dedicated view page for each listing featuring full descriptions, responsive image display, map integration, and user reviews.
- **Full CRUD Functionality:** Create, view, edit, and delete property listings.
- **User Reviews:** Logged-in users can add and delete reviews on listings.
- **Cloud Image Uploads:** Upload listing photos directly to Cloudinary when creating or updating a stay.
- **Persistent Sessions:** User sessions are securely stored in MongoDB Atlas using `connect-mongo`.
- **Flash Messages & Error Handling:** User-friendly notifications and custom Express error handling (including 404 handling and automatic redirect from `/` to `/listings`).

---

## How to Run & Test Locally

### 1. Clone the repository
```bash
git clone https://github.com/vaibhav-bhardwaj02/MyStay.git
cd MyStay
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory and add your configuration keys:
```env
ATLASDB_URL=your_mongodb_atlas_connection_string
SECRET=your_session_secret
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
```

### 4. (Optional) Seed Sample Data
To populate your database with the sample listings from `init/data.js`:
```bash
cd init
node index.js
cd ..
```
*(Ensure the `owner` ID in `init/index.js` matches a valid user `_id` in your MongoDB `users` collection.)*

### 5. Start the server
```bash
node app.js
```
Open your browser and go to **`http://localhost:8080/listings`**.

---

## Testing Checklist
- **Root Redirect:** Visit `/` and confirm it redirects cleanly to `/listings`.
- **Listings & Views:** Click into any listing to verify full details, responsive image layout, and map rendering.
- **Auth Flow:** Sign up / log in with a test account and confirm session persistence on page refresh.
- **CRUD Operations:** Create a new listing with an image upload, edit its details, add a review, and delete the test listing.

---

## Author
**Vaibhav Sharma**  
GitHub: [@vaibhav-bhardwaj02](https://github.com/vaibhav-bhardwaj02)