"# Phishing URL Detector

A Flask-based machine learning application that detects phishing URLs using a pre-trained Logistic Regression model. The app provides both a web UI and REST API for URL classification.

## Features

- **ML-Powered Detection**: Uses scikit-learn's Logistic Regression model trained on URL characteristics
- **Web Interface**: User-friendly HTML form for URL submission
- **REST API**: JSON endpoint for programmatic access
- **CORS Enabled**: Supports cross-origin requests for frontend integration
- **Automatic Model Download**: Fetches the TF-IDF vectorizer from Google Drive on first run
- **URL Cleaning**: Preprocesses URLs to extract relevant features

## Project Structure

```
phishing_app/
├── app.py                              # Flask application
├── requirements.txt                    # Python dependencies
├── runtime.txt                         # Python version specification
├── Procfile                            # Heroku deployment configuration
├── templates/
│   └── index.html                      # Web UI template
├── logistic_regression_phishing_model.pkl  # Pre-trained model
└── tfidf_vectorizer_lr.pkl             # TF-IDF vectorizer (downloaded on startup)
```

## Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd phishing_app
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

### Running the Application

```bash
python app.py
```

The app will start on `http://localhost:5000` by default.

### Web Interface

1. Open `http://localhost:5000` in your browser
2. Enter a URL in the form
3. Click submit to get the prediction

### API Usage

**Endpoint**: `POST /api/predict`

**Request**:
```json
{
  "url": "https://example.com/suspicious-page"
}
```

**Response**:
```json
{
  "url": "https://example.com/suspicious-page",
  "prediction": "legit",
  "probability": 95.23
}
```

**cURL Example**:
```bash
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

## Model Details

- **Algorithm**: Logistic Regression
- **Feature Extraction**: TF-IDF Vectorizer on cleaned URLs
- **Output**: Binary classification (legit/phishing) with probability score
- **Language Support**: Supports Arabic and English interfaces

## URL Cleaning Pipeline

The application cleans URLs before analysis:
- Convert to lowercase
- Remove protocol (`https://`, `http://`)
- Remove `www` subdomains
- Remove port numbers
- Remove query strings and fragments
- Normalize special characters and whitespace

## Dependencies

- **Flask** (3.1.1): Web framework
- **scikit-learn** (1.1.3): Machine learning library
- **numpy** (1.24.4): Numerical computing
- **joblib** (1.5.1): Model serialization
- **requests** (2.32.4): HTTP library for downloading models
- **flask-cors** (6.0.1): CORS support

## Deployment

### Heroku Deployment

The app is configured for Heroku deployment:

1. Ensure `Procfile` exists (already included)
2. Deploy using Heroku CLI:
   ```bash
   heroku login
   heroku create your-app-name
   git push heroku main
   ```

## Configuration

- **Port**: Default `5000`, or set via `PORT` environment variable
- **Host**: `0.0.0.0` (accessible from any network interface)
- **CORS**: Enabled for all origins

## Troubleshooting

- **Vectorizer Download Fails**: Check internet connection and Google Drive file ID
- **Model Not Found**: Ensure `logistic_regression_phishing_model.pkl` exists in the project root
- **Port Already in Use**: Set a different port via environment variable:
  ```bash
  set PORT=8000
  python app.py
  ```

## File Descriptions

| File | Purpose |
|------|---------|
| `app.py` | Main Flask application with routes and model logic |
| `requirements.txt` | Python package dependencies |
| `runtime.txt` | Python version for deployment |
| `Procfile` | Heroku process definition |
| `templates/index.html` | HTML form for web interface |
| `logistic_regression_phishing_model.pkl` | Trained ML model |
| `tfidf_vectorizer_lr.pkl` | Feature vectorizer (auto-downloaded) |

## Future Enhancements

- Add URL reputation checking via third-party APIs
- Implement real-time model retraining
- Add support for more languages
- Create admin dashboard for model metrics
- Add URL whitelist/blacklist functionality

## License

[Specify your license here]

## Author

[Your name/organization]" 
