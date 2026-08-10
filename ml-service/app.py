"""
Smart Complaint System — ML Classification Microservice
Flask REST API that classifies complaint text into category, priority, department.
Falls back to keyword rules when the model is unavailable.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from model.classifier import ComplaintClassifier
import logging

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

classifier = ComplaintClassifier()


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "running", "service": "ml-classifier"})


@app.route("/classify", methods=["POST"])
def classify():
    data = request.get_json()
    if not data or "text" not in data:
        return jsonify({"error": "Missing 'text' in request body"}), 400

    text = data["text"].strip()
    if not text:
        return jsonify({"error": "Empty text"}), 400

    departments = data.get("departments")
    result = classifier.classify(text, departments)
    log.info(f"Classified: '{text[:60]}' → {result}")
    return jsonify(result)


@app.route("/batch", methods=["POST"])
def batch_classify():
    data = request.get_json()
    if not data or "texts" not in data:
        return jsonify({"error": "Missing 'texts' field"}), 400

    results = [classifier.classify(t) for t in data["texts"]]
    return jsonify({"results": results})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
