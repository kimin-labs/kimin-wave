# kimini wave

A Flask-based music streaming platform for African artists. Upload, share, and stream MP3 music with a custom audio player.

## Features

- **Artist Authentication** — Sign up, log in, and manage your uploads
- **Song Upload** — Upload MP3 files with optional cover images (JPG/PNG)
- **Custom Audio Player** — Play, pause, seek, volume control, and download per song
- **Demo Mode** — Preloaded demo songs and a demo account (`demo` / `demo123`)
- **Responsive Design** — Works on desktop and mobile

## Tech Stack

| Layer    | Technology |
|----------|-----------|
| Backend  | Python, Flask, SQLAlchemy, Werkzeug |
| Frontend | HTML, CSS, JavaScript, Font Awesome |
| Database | SQLite |
| Storage  | Local filesystem (`static/uploads/`) |

## Quick Start

1. **Clone the repo**
   ```bash
   git clone https://github.com/kimin-labs/kimin-wave.git
   cd kimin-wave
   ```

2. **Install dependencies**
   ```bash
   pip install flask flask-sqlalchemy werkzeug
   ```

3. **Run the app**
   ```bash
   python app.py
   ```

4. Open `http://localhost:5000` in your browser.

## Usage

- Browse songs on the homepage
- Sign up as an artist to upload your own MP3s
- Each song gets a custom player with progress bar, volume slider, and download button

## Project Structure

```
music/
├── app.py                 # Flask application (routes, models, auth)
├── templates/             # HTML templates
│   ├── index.html         # Homepage with song grid
│   ├── login.html         # Artist login
│   ├── signup.html        # Artist registration
│   └── upload.html        # Song upload form with preview
├── static/
│   ├── css/style.css      # Styles
│   ├── js/main.js         # Audio player logic
│   ├── js/upload-preview.js # Upload preview functionality
│   └── uploads/           # User-uploaded songs and covers
├── instance/
│   └── database.db        # SQLite database
└── README.md
```

## Demo

Use the following credentials to test the platform:

- **Username:** `demo`
- **Password:** `demo123`

## License

MIT
