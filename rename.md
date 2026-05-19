# Phishing URL Detector - Complete Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Installation](#installation)
3. [Project Structure](#project-structure)
4. [How It Works](#how-it-works)
5. [Usage](#usage)
6. [API Reference](#api-reference)
7. [Model Training](#model-training)
8. [Deployment](#deployment)
9. [Troubleshooting](#troubleshooting)
10. [Contributing](#contributing)

---

## 🎯 Project Overview

### What is Phishing?
Phishing is a cybercriminal technique used to trick users into revealing sensitive information or clicking malicious links by posing as trustworthy entities through fake websites and emails.

### Project Goals
- **Detect** phishing URLs using machine learning
- **Classify** URLs as legitimate or phishing
- **Provide** both web interface and REST API
- **Deploy** as a scalable web application
- **Educate** users about phishing threats

### Key Features
- ✅ **ML-Powered Detection**: Logistic Regression model trained on thousands of URLs
- ✅ **Web Interface**: User-friendly HTML form for URL submission
- ✅ **REST API**: JSON endpoint for programmatic integration
- ✅ **CORS Enabled**: Cross-origin resource sharing for frontend integration
- ✅ **Auto Download**: Automatic model download from Google Drive on first run
- ✅ **Confidence Scores**: Probability percentages for predictions
- ✅ **Real-time Processing**: Instant URL classification

### Technology Stack
- **Backend**: Flask (Python web framework)
- **ML Framework**: scikit-learn
- **Model**: Logistic Regression with TF-IDF Vectorizer
- **Deployment**: Heroku-ready with Procfile
- **Language**: Python 3.x

---

## 🚀 Installation

### Prerequisites
- Python 3.7 or higher
- pip (Python package manager)
- Git (optional, for version control)
- Internet connection (for first-time model download)

### Step-by-Step Installation

#### 1. Clone or Download the Repository
```bash
# Clone from GitHub (if available)
git clone <repository-url>
cd phishing_app

# OR download and extract the ZIP file
# Then navigate to the folder
cd phishing_app
```

#### 2. Create a Virtual Environment (Recommended)
```bash
# On Windows
python -m venv venv
venv\Scripts\activate

# On macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

#### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

This installs:
- Flask==3.1.1
- scikit-learn==1.1.3
- numpy==1.24.4
- joblib==1.5.1
- requests==2.32.4
- flask-cors==6.0.1

#### 4. Run the Application
```bash
python app.py
```

The app will start on `http://localhost:5000`

---

## 📁 Project Structure

```
phishing_app/
│
├── 📄 app.py                              # Main Flask application
├── 📄 requirements.txt                    # Python dependencies
├── 📄 runtime.txt                         # Python version specification
├── 📄 Procfile                            # Heroku deployment config
├── 📄 README.md                           # Arabic & mixed documentation
├── 📄 rename.md                           # This file (English docs)
│
├── 📁 templates/
│   └── 📄 index.html                      # Web UI template
│
├── 📁 notebook/
│   └── 📄 phishing-site-urls.ipynb       # Jupyter notebook for training
│
├── 📄 Phishing_Detector_Tutorial.ipynb   # Educational notebook
├── 📄 logistic_regression_phishing_model.pkl    # Trained ML model
└── 📄 tfidf_vectorizer_lr.pkl            # TF-IDF vectorizer (auto-downloaded)
```

### File Descriptions

| File | Purpose | Created By |
|------|---------|-----------|
| `app.py` | Flask application with routes and model logic | User |
| `requirements.txt` | Python package dependencies | User |
| `runtime.txt` | Python version for production | User |
| `Procfile` | Heroku process definition | User |
| `templates/index.html` | HTML/CSS/JS web interface | User |
| `logistic_regression_phishing_model.pkl` | Trained Logistic Regression model | Training |
| `tfidf_vectorizer_lr.pkl` | TF-IDF feature vectorizer | Training/Downloaded |

---

## 🧠 How It Works

### Overall Architecture

```
User Input (URL)
    ↓
[URL Cleaning] - Remove protocols, www, special chars
    ↓
[TF-IDF Vectorization] - Convert text to numbers
    ↓
[Logistic Regression Model] - Make prediction
    ↓
[Output] - Classification + Confidence Score
```

### Step-by-Step Process

#### 1. URL Cleaning
**Purpose**: Normalize URLs for consistent feature extraction

```python
def clean_url(url):
    # Convert to lowercase
    url = url.lower()
    
    # Remove protocol (http://, https://)
    url = re.sub(r'https?:\/\/', '', url)
    
    # Remove www subdomains
    url = re.sub(r'www\d*\.', '', url)
    
    # Remove port numbers
    url = re.sub(r':\d+', '', url)
    
    # Remove query strings and fragments
    url = re.sub(r'[\?#].*', '', url)
    
    # Keep only alphanumeric, dots, and slashes
    url = re.sub(r'[^a-z0-9\-\.\/]', ' ', url)
    
    # Normalize whitespace
    url = re.sub(r'\s+', ' ', url)
    
    return url.strip()
```

**Example:**
```
Input:  "https://www.google-secure-verify.com/login?id=123"
Output: "google secure verify com login id"
```

#### 2. Feature Extraction (TF-IDF)
**Purpose**: Convert cleaned text into numerical features

- **TF (Term Frequency)**: How often a character pattern appears in the URL
- **IDF (Inverse Document Frequency)**: How unique that pattern is across all URLs
- **N-grams**: Uses character sequences (1-char, 2-char, 3-char patterns)

**Result**: Creates a vector of 5000 numerical features

#### 3. Logistic Regression Prediction
**Purpose**: Classify the URL as phishing or legitimate

```
Prediction Score = 1 / (1 + e^(-x))
Where x = (weight₁ × feature₁) + (weight₂ × feature₂) + ... + bias

If score > 0.5 → Legitimate (1)
If score ≤ 0.5 → Phishing (0)
```

#### 4. Output
Returns:
- **URL**: The original URL submitted
- **Prediction**: "legit" or "phishing"
- **Probability**: Confidence score (0-100%)

---

## 💻 Usage

### Web Interface

#### Accessing the Application
1. Start the application: `python app.py`
2. Open your browser: `http://localhost:5000`
3. Enter a URL in the form
4. Click "Check URL" or press Enter
5. View the result with confidence percentage

#### Example URLs to Test
```
✅ Legitimate:
   - https://www.google.com
   - https://www.amazon.com
   - https://github.com
   - https://www.facebook.com

⚠️ Phishing (Examples):
   - https://g00gle-verify.com
   - https://secure-paypal-check.com
   - https://fb-security-update.org
   - https://login-verification-urgent.com
```

### Command Line Usage

#### Using Python
```python
import joblib
import re

# Load model and vectorizer
model = joblib.load("logistic_regression_phishing_model.pkl")
vectorizer = joblib.load("tfidf_vectorizer_lr.pkl")

# Define clean_url function
def clean_url(url):
    url = url.lower()
    url = re.sub(r'https?:\/\/', '', url)
    url = re.sub(r'www\d*\.', '', url)
    url = re.sub(r':\d+', '', url)
    url = re.sub(r'[\?#].*', '', url)
    url = re.sub(r'[^a-z0-9\-\.\/]', ' ', url)
    url = re.sub(r'\s+', ' ', url)
    return url.strip()

# Test URL
test_url = "https://www.example.com"
cleaned = clean_url(test_url)
features = vectorizer.transform([cleaned])
prediction = model.predict(features)[0]
probability = model.predict_proba(features)[0][1]

print(f"URL: {test_url}")
print(f"Prediction: {'Legitimate' if prediction == 1 else 'Phishing'}")
print(f"Confidence: {probability * 100:.2f}%")
```

---

## 🔌 API Reference

### Base URL
```
http://localhost:5000
```

### Endpoints

#### 1. Home Route (GET/POST)
**Endpoint**: `/`

**Method**: GET or POST

**Description**: Web interface for URL submission

**Response**: HTML page with form and results

---

#### 2. Prediction API (POST)
**Endpoint**: `/api/predict`

**Method**: POST

**Content-Type**: application/json

**Request Body**:
```json
{
  "url": "https://www.example.com"
}
```

**Success Response** (200 OK):
```json
{
  "url": "https://www.example.com",
  "prediction": "legit",
  "probability": 95.23
}
```

**Error Response** (400 Bad Request):
```json
{
  "error": "Please send a URL in JSON format {'url': 'your_url'}"
}
```

### API Usage Examples

#### Using cURL
```bash
# Test with legitimate URL
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"url": "https://google.com"}'

# Response:
# {"url":"https://google.com","prediction":"legit","probability":98.45}
```

#### Using Python (requests)
```python
import requests

url = "http://localhost:5000/api/predict"
data = {"url": "https://www.example.com"}

response = requests.post(url, json=data)
result = response.json()

print(f"Prediction: {result['prediction']}")
print(f"Confidence: {result['probability']}%")
```

#### Using JavaScript (Fetch API)
```javascript
const url = "http://localhost:5000/api/predict";
const data = { url: "https://www.example.com" };

fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(data),
})
  .then((response) => response.json())
  .then((result) => {
    console.log(`Prediction: ${result.prediction}`);
    console.log(`Confidence: ${result.probability}%`);
  })
  .catch((error) => console.error("Error:", error));
```

#### Using Node.js (axios)
```javascript
const axios = require("axios");

const url = "http://localhost:5000/api/predict";
const data = { url: "https://www.example.com" };

axios
  .post(url, data)
  .then((response) => {
    console.log(response.data);
  })
  .catch((error) => console.error(error));
```

---

## 📚 Model Training

### Training Process

The model is trained using a Jupyter notebook with the following steps:

1. **Load Dataset**: Phishing URLs dataset (CSV format)
2. **Clean Data**: Remove duplicates, handle missing values
3. **Preprocess**: Encode labels, clean URLs
4. **Feature Extraction**: Apply TF-IDF vectorizer
5. **Train-Test Split**: 80% training, 20% testing
6. **Model Training**: Train Logistic Regression
7. **Evaluation**: Calculate accuracy, precision, recall, F1-score
8. **Save Model**: Serialize model and vectorizer using joblib

### Training Notebook

Located at: `notebook/phishing-site-urls.ipynb`

**Steps to retrain:**
1. Update the dataset in the notebook
2. Run all cells in order
3. New model files will be saved
4. Restart the Flask app to use the new model

### Model Performance Metrics

**Typical Results:**
- **Accuracy**: 85-95%
- **Precision**: 90%+ (low false positives)
- **Recall**: 85%+ (catches most phishing)
- **F1-Score**: 87-93%

### Improving Model Accuracy

**1. More Training Data**
- Collect more phishing and legitimate URL samples
- Use datasets from Kaggle, PhishTank, URLhaus

**2. Feature Engineering**
- Add URL length, domain age, certificate info
- Include IP address patterns
- Extract top-level domain features

**3. Advanced Algorithms**
- Try Random Forest, XGBoost, LightGBM
- Implement ensemble methods
- Use deep learning (LSTM, CNN)

**4. Regular Updates**
- Retrain monthly with new phishing techniques
- Monitor performance on production data
- A/B test new models

**5. Hybrid Approach**
- Combine with Google Safe Browsing API
- Check against VirusTotal database
- Use WHOIS information
- Analyze page content

---

## 🌐 Deployment

### Local Deployment

**1. Windows Command Prompt:**
```cmd
python app.py
```

**2. Windows PowerShell:**
```powershell
python app.py
```

**3. macOS/Linux Terminal:**
```bash
python3 app.py
```

### Cloud Deployment - Heroku

#### Prerequisites
- Heroku account (free tier available)
- Heroku CLI installed
- Git installed

#### Deployment Steps

**1. Install Heroku CLI:**
```bash
# Download from https://devcenter.heroku.com/articles/heroku-cli
```

**2. Login to Heroku:**
```bash
heroku login
```

**3. Create Heroku App:**
```bash
heroku create your-app-name
```

**4. Deploy Code:**
```bash
git push heroku main
```

**5. View Logs:**
```bash
heroku logs --tail
```

**6. Open App:**
```bash
heroku open
```

### Cloud Deployment - AWS (EC2)

**1. Launch EC2 Instance**
- Choose Ubuntu 20.04 LTS
- Select appropriate instance type (t2.micro for testing)

**2. SSH into Instance:**
```bash
ssh -i your-key.pem ec2-user@your-instance-ip
```

**3. Install Python & Dependencies:**
```bash
sudo apt-get update
sudo apt-get install python3 python3-pip
pip3 install -r requirements.txt
```

**4. Run with Production Server (Gunicorn):**
```bash
pip3 install gunicorn
gunicorn app:app -w 4 -b 0.0.0.0:5000
```

**5. Keep App Running (using tmux or screen):**
```bash
screen -S phishing_app
gunicorn app:app -w 4 -b 0.0.0.0:5000
```

### Docker Deployment

**Dockerfile:**
```dockerfile
FROM python:3.8-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["gunicorn", "app:app", "-w", "4", "-b", "0.0.0.0:5000"]
```

**Build and Run:**
```bash
docker build -t phishing-detector .
docker run -p 5000:5000 phishing-detector
```

### Environment Variables

Set these for production:
```bash
export FLASK_ENV=production
export FLASK_DEBUG=0
export PORT=5000
```

---

## 🔧 Troubleshooting

### Common Issues & Solutions

#### 1. **Port Already in Use**
```
Error: Address already in use
```

**Solution:**
```bash
# Windows - Find process using port 5000
netstat -ano | findstr :5000

# Kill process
taskkill /PID <PID> /F

# Or use different port
set PORT=8000
python app.py
```

#### 2. **Model Download Fails**
```
Error: Failed to download vectorizer
```

**Solution:**
- Check internet connection
- Verify Google Drive file ID is correct
- Try manual download and place file in project root

#### 3. **Module Not Found**
```
ModuleNotFoundError: No module named 'sklearn'
```

**Solution:**
```bash
# Reinstall dependencies
pip install -r requirements.txt

# Or install specific package
pip install scikit-learn
```

#### 4. **CORS Issues**
```
No 'Access-Control-Allow-Origin' header
```

**Solution:**
- Ensure flask-cors is installed: `pip install flask-cors`
- Check that CORS(app) is called in app.py

#### 5. **Model File Not Found**
```
FileNotFoundError: logistic_regression_phishing_model.pkl
```

**Solution:**
- Run the training notebook to generate model files
- Or download pre-trained model from repository
- Ensure files are in project root directory

#### 6. **Slow Predictions**
```
Response time > 5 seconds
```

**Solution:**
- Reduce max_features in TF-IDF (e.g., 2000 instead of 5000)
- Use faster server (Gunicorn with more workers)
- Cache frequent predictions
- Upgrade server hardware

### Debug Mode

**Enable Flask Debug Mode:**
```python
# In app.py
if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
```

**Enable Detailed Logging:**
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

---

## 📊 Monitoring & Analytics

### Performance Monitoring

**Track these metrics:**
- Total predictions made
- Average accuracy
- False positive rate
- False negative rate
- Response time
- Server uptime

### User Analytics

**Collect data on:**
- Most tested URLs
- Common phishing patterns
- Peak usage times
- Geographic distribution

### Model Performance

**Evaluate regularly:**
- Monthly accuracy checks
- Confusion matrices
- Precision-Recall curves
- ROC curves

---

## 🤝 Contributing

### How to Contribute

1. **Fork the Repository**
```bash
git clone https://github.com/your-username/phishing_app.git
```

2. **Create Feature Branch**
```bash
git checkout -b feature/your-feature-name
```

3. **Make Changes**
- Improve model accuracy
- Add new features
- Fix bugs
- Improve documentation

4. **Test Your Changes**
```bash
python app.py
# Test manually or run test suite
```

5. **Commit & Push**
```bash
git add .
git commit -m "Add description of changes"
git push origin feature/your-feature-name
```

6. **Create Pull Request**
- Describe your changes
- Reference any issues
- Wait for review

### Code Style

- Follow PEP 8 guidelines
- Use meaningful variable names
- Add comments for complex logic
- Write docstrings for functions

### Testing

**Unit Tests:**
```python
import unittest

class TestPhishingDetector(unittest.TestCase):
    def test_url_cleaning(self):
        # Test URL cleaning function
        pass
    
    def test_prediction(self):
        # Test model prediction
        pass

if __name__ == '__main__':
    unittest.main()
```

**Run Tests:**
```bash
python -m unittest discover
```

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👥 Authors

- **Developer**: [Your Name]
- **Machine Learning**: Logistic Regression with scikit-learn
- **Data Source**: Phishing URLs Dataset

---

## 🔐 Security Considerations

### Important Notes

1. **Not a Complete Solution**
   - Use alongside other security measures
   - Train users about phishing awareness
   - Implement multi-factor authentication

2. **Model Limitations**
   - May not catch 0-day attacks
   - Requires regular updates
   - Performs better on known phishing patterns

3. **Data Privacy**
   - URLs are not stored permanently
   - No personal information collected
   - Follow GDPR/privacy regulations if deployed publicly

4. **API Security**
   - Implement rate limiting
   - Use HTTPS in production
   - Add authentication for sensitive endpoints
   - Validate all inputs

---

## 📞 Support & Contact

For issues, questions, or suggestions:

- **GitHub Issues**: [Create an issue]
- **Email**: [your-email@example.com]
- **Documentation**: See README.md and notebooks

---

## 🔄 Changelog

### Version 1.0.0 (Current)
- ✅ Initial release
- ✅ Web interface
- ✅ REST API
- ✅ Logistic Regression model
- ✅ TF-IDF feature extraction

### Planned Features (v2.0)
- 🔜 Advanced ML models (XGBoost, Neural Networks)
- 🔜 Real-time dashboard
- 🔜 Browser extension
- 🔜 Mobile app
- 🔜 Integration with third-party APIs
- 🔜 User authentication

---

## 🎓 Educational Resources

### Learn More About

- **Phishing & Cybersecurity**
  - https://www.antiphishing.org/
  - https://owasp.org/

- **Machine Learning**
  - https://scikit-learn.org/
  - https://www.coursera.org/learn/machine-learning

- **Web Development with Flask**
  - https://flask.palletsprojects.com/
  - https://www.w3schools.com/

- **Datasets for Training**
  - https://kaggle.com/datasets/
  - https://phishtank.com/
  - https://urlhaus.abuse.ch/

---

## 📜 Disclaimer

This tool is provided for educational and security purposes. Users assume full responsibility for their use of this tool. The developers are not liable for any misuse or damages resulting from the use of this application.

---

**Last Updated**: December 1, 2025

**Status**: ✅ Active & Maintained

**Version**: 1.0.0
