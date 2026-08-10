"""
ComplaintClassifier
Classifies complaint text into:
  - category  : Water | Waste Management | Electricity | Transport | Air Quality | Maintenance | General
  - priority  : URGENT | HIGH | NORMAL | LOW
  - department: matching department name

Primary: uses zero-shot classification via HuggingFace transformers (if available).
Fallback: fast keyword-based rules (always available, no GPU needed).
"""

import re
import logging

log = logging.getLogger(__name__)

# ─── Department / Category mapping ────────────────────────────────────────────
DEPARTMENTS = {
    "Water Department":  ["water", "pipe", "leak", "flood", "drainage", "tap", "sewage", "plumbing", "burst"],
    "Waste Management":  ["garbage", "dustbin", "waste", "trash", "overflow", "rubbish", "litter", "dump", "compost", "recycl"],
    "Electricity":       ["electricity", "power", "light", "wire", "voltage", "outage", "blackout", "electric", "pole", "transformer"],
    "Transport":         ["road", "pothole", "traffic", "transport", "bus", "signal", "footpath", "pavement", "crossing", "bridge"],
    "Air Quality":       ["gas", "pollution", "air", "smell", "fume", "smoke", "odour", "odor", "toxic", "chemical", "dust"],
    "Maintenance":       ["building", "wall", "crack", "broken", "repair", "maintenance", "facility", "infrastructure", "damage"],
    "General":           [],
}

CATEGORY_MAP = {
    "Water Department":  "Water",
    "Waste Management":  "Waste Management",
    "Electricity":       "Electricity",
    "Transport":         "Transport",
    "Air Quality":       "Air Quality",
    "Maintenance":       "Maintenance",
    "General":           "General",
}

# ─── Priority keywords ─────────────────────────────────────────────────────────
URGENT_WORDS = ["urgent", "emergency", "danger", "fire", "explosion", "hazard", "toxic", "electrocution", "death", "flood", "burst"]
HIGH_WORDS   = ["leak", "overflow", "power outage", "blackout", "pothole", "broken", "sewage", "fume", "smoke"]
LOW_WORDS    = ["suggestion", "request", "minor", "small", "slight", "improve"]


class ComplaintClassifier:
    def __init__(self):
        self._pipeline = None
        self._try_load_transformers()

    def _try_load_transformers(self):
        """Try to load a zero-shot pipeline. Silently skip if not installed."""
        try:
            from transformers import pipeline
            log.info("Loading zero-shot classification model...")
            self._pipeline = pipeline(
                "zero-shot-classification",
                model="facebook/bart-large-mnli",
            )
            log.info("HuggingFace model loaded ✅")
        except Exception as e:
            log.warning(f"HuggingFace not available, using keyword fallback: {e}")
            self._pipeline = None

    def classify(self, text: str, custom_departments: list = None) -> dict:
        # First, try to find a strong keyword match
        kw_result = self._classify_keywords(text)
        
        # If we found a matching department (other than General), trust the keywords!
        if kw_result["department"] != "General":
            # If the user provided custom departments, and our keyword department is mapped to one of them
            # For example, "Waste Management" might map to "Sanitation" in the backend. 
            # We'll return the keyword department, and the Java backend will map it if needed.
            return kw_result

        # If no strong keyword match, fall back to the ML Zero-Shot model
        if self._pipeline:
            return self._classify_ml(text, custom_departments)
            
        return kw_result

    # ─── ML path ──────────────────────────────────────────────────────────────
    def _classify_ml(self, text: str, custom_departments: list = None) -> dict:
        # If custom departments are provided, use them. Otherwise, fall back to DEPARTMENTS keys.
        if custom_departments:
            labels = [d for d in custom_departments if d.lower() != "general"]
        else:
            labels = [d for d in DEPARTMENTS.keys() if d != "General"]
        
        # Add a hypothesis template to guide the zero-shot classifier
        result = self._pipeline(text, candidate_labels=labels, hypothesis_template="This complaint should be handled by the {}.")
        
        best_label = result["labels"][0]
        best_score = result["scores"][0]
        
        # If the model is not very confident, fall back to General
        if best_score < 0.15:
            department = "General"
        else:
            department = best_label
            
        category = CATEGORY_MAP.get(department, department) # Fallback to department name if category isn't mapped
        priority = self._infer_priority(text)
        return {"category": category, "priority": priority, "department": department, "method": "ml"}

    # ─── Keyword fallback ──────────────────────────────────────────────────────
    def _classify_keywords(self, text: str) -> dict:
        lower = text.lower()

        # Determine department
        department = "General"
        best_score = 0
        for dept, keywords in DEPARTMENTS.items():
            score = sum(1 for kw in keywords if kw in lower)
            if score > best_score:
                best_score = score
                department = dept

        category = CATEGORY_MAP[department]
        priority = self._infer_priority(lower)
        return {"category": category, "priority": priority, "department": department, "method": "keyword"}

    # ─── Priority inference ────────────────────────────────────────────────────
    def _infer_priority(self, text: str) -> str:
        lower = text.lower()
        if any(w in lower for w in URGENT_WORDS):
            return "URGENT"
        if any(w in lower for w in HIGH_WORDS):
            return "HIGH"
        if any(w in lower for w in LOW_WORDS):
            return "LOW"
        return "NORMAL"
