"""
File: app.py
Main Flask application - handles routes, authentication, and file uploads
"""
import os
from flask import Flask, render_template, request, redirect, url_for, session, flash,g
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename

# Initialize Flask app
app = Flask(__name__)
app.secret_key = 'prototype_secret_key_12345'  # For development only
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = 'static/uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Allowed file extensions
ALLOWED_AUDIO = {'mp3'}
ALLOWED_IMAGES = {'jpg', 'jpeg', 'png'}

# Initialize database
db = SQLAlchemy(app)

# Database Models
class User(db.Model):
    """User table for artist authentication"""
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, server_default=db.func.now())

class Song(db.Model):
    """Songs table for storing song information"""
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    artist = db.Column(db.String(100), nullable=False)
    filename = db.Column(db.String(200), nullable=False)
    cover_image = db.Column(db.String(200), nullable=True)
    uploaded_by = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    uploaded_at = db.Column(db.DateTime, server_default=db.func.now())

# Helper functions
def allowed_audio(filename):
    """Check if uploaded audio file is MP3"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_AUDIO

def allowed_image(filename):
    """Check if uploaded image file is allowed format"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_IMAGES

def create_upload_folders():
    """Create necessary upload folders if they don't exist"""
    folders = ['static/uploads/songs', 'static/uploads/covers']
    for folder in folders:
        if not os.path.exists(folder):
            os.makedirs(folder)

# Routes
@app.route('/')
def index():
    """Home page - displays latest songs"""
    songs = Song.query.order_by(Song.uploaded_at.desc()).all()
    return render_template('index.html', songs=songs, user=session.get('user'))

@app.route('/login', methods=['GET', 'POST'])
def login():
    """Artist login page"""
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        
        user = User.query.filter_by(username=username).first()
        
        if user and check_password_hash(user.password, password):
            session['user'] = {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
            flash('Login successful!', 'success')
            return redirect(url_for('index'))
        else:
            flash('Invalid username or password', 'error')
    
    return render_template('login.html')

@app.route('/signup', methods=['GET', 'POST'])
def signup():
    """Artist signup page"""
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email')
        password = request.form.get('password')
        confirm_password = request.form.get('confirm_password')
        
        # Basic validation
        if password != confirm_password:
            flash('Passwords do not match', 'error')
            return redirect(url_for('signup'))
        
        if User.query.filter_by(username=username).first():
            flash('Username already exists', 'error')
            return redirect(url_for('signup'))
        
        if User.query.filter_by(email=email).first():
            flash('Email already registered', 'error')
            return redirect(url_for('signup'))
        
        # Create new user
        hashed_password = generate_password_hash(password)
        new_user = User(username=username, email=email, password=hashed_password)
        
        db.session.add(new_user)
        db.session.commit()
        
        flash('Registration successful! Please login.', 'success')
        return redirect(url_for('login'))
    
    return render_template('signup.html')

@app.route('/upload', methods=['GET', 'POST'])
def upload():
    """Song upload page (requires login)"""
    if 'user' not in session:
        flash('Please login to upload songs', 'error')
        return redirect(url_for('login'))
    
    if request.method == 'POST':
        title = request.form.get('title')
        artist = request.form.get('artist')
        song_file = request.files.get('song_file')
        cover_file = request.files.get('cover_image')
        
        # Validate required fields
        if not title or not artist or not song_file:
            flash('Please fill all required fields', 'error')
            return redirect(url_for('upload'))
        
        # Validate audio file
        if not allowed_audio(song_file.filename):
            flash('Only MP3 files are allowed for songs', 'error')
            return redirect(url_for('upload'))
        
        # Validate cover image if provided
        cover_filename = None
        if cover_file and cover_file.filename:
            if not allowed_image(cover_file.filename):
                flash('Only JPG, JPEG or PNG images are allowed', 'error')
                return redirect(url_for('upload'))
            
            # Save cover image
            cover_filename = secure_filename(cover_file.filename)
            cover_path = os.path.join('covers', cover_filename)
            cover_file.save(os.path.join(app.config['UPLOAD_FOLDER'], 'covers', cover_filename))
        
        # Save song file
        song_filename = secure_filename(song_file.filename)
        song_path = os.path.join('songs', song_filename)
        song_file.save(os.path.join(app.config['UPLOAD_FOLDER'], 'songs', song_filename))
        
        # Save to database
        new_song = Song(
            title=title,
            artist=artist,
            filename=song_path,
            cover_image=cover_path if cover_filename else 'covers/default.jpg',
            uploaded_by=session['user']['id']
        )
        
        db.session.add(new_song)
        db.session.commit()
        
        flash('Song uploaded successfully!', 'success')
        return redirect(url_for('index'))
    
    return render_template('upload.html', user=session.get('user'))

@app.route('/logout')
def logout():
    """Logout user"""
    session.pop('user', None)
    flash('Logged out successfully', 'success')
    return redirect(url_for('index'))

# Initialize database and create default data
@app.before_request
def initialize_once():
    if not getattr(g, 'initialized', False):
        create_upload_folders()
        db.create_all()
        # Dummy user & songs
        demo_user = User.query.filter_by(username='demo').first()
        if not demo_user:
            demo_user = User(
                username='demo',
                email='demo@artist.com',
                password=generate_password_hash('demo123')
            )
            db.session.add(demo_user)
            db.session.commit()

        # Dummy songs
        if Song.query.count() == 0:
            dummy_songs = [
                Song(
                    title="Moyo Wangu",
                    artist="Diamond Platnumz",
                    filename="songs/dummy1.mp3",
                    cover_image="covers/dummy1.jpg",
                    uploaded_by=demo_user.id
                ),
                Song(
                    title="Kushoto Kulia",
                    artist="Ali Kiba",
                    filename="songs/dummy2.mp3",
                    cover_image="covers/dummy2.jpg",
                    uploaded_by=demo_user.id
                ),
                Song(
                    title="Sweet Love",
                    artist="Rosa Ree",
                    filename="songs/dummy3.mp3",
                    cover_image="covers/dummy3.jpg",
                    uploaded_by=demo_user.id
                )
            ]
            for song in dummy_songs:
                db.session.add(song)
            db.session.commit()
        
        g.initialized = True


with app.app_context():
    demo_user = User.query.filter_by(username='demo').first()


if __name__ == '__main__':
    app.run(debug=True, port=5000)