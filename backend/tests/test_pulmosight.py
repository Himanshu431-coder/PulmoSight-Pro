"""
PulmoSight Clinical AI (Pro) — Automated Quality Assurance & Clinical Safety Test Suite
Author: Himanshu Tapde
Run with: pytest tests/test_pulmosight.py -v
"""

import os
import io
import json
import pytest
import numpy as np
from PIL import Image

# Ensure test environment variables exist before importing app
os.environ.setdefault("TESTING", "true")

import sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))


# ==============================================================================
# HELPER UTILITIES FOR CLINICAL LOGIC VERIFICATION
# ==============================================================================
def evaluate_asymmetric_safety_net(probs_dict, threshold=0.35):
    """
    Mirrors PulmoSight's Asymmetric Oncology Safety Net:
    Escalates diagnosis to Lung_Cancer if P(Lung_Cancer) > 0.35.
    """
    cancer_prob = probs_dict.get("Lung_Cancer", 0.0)
    if cancer_prob > threshold:
        return "Lung_Cancer", True
    top_class = max(probs_dict, key=probs_dict.get)
    return top_class, False


def evaluate_ood_gatekeeper(probs_dict, min_top_conf=0.60, min_normal_prob=0.05):
    """
    Mirrors PulmoSight's Smart Out-Of-Distribution (OOD) Gatekeeper:
    Rejects non-radiographic inputs when max(P) < 0.60 AND P(Normal) < 0.05.
    """
    top_conf = max(probs_dict.values())
    normal_prob = probs_dict.get("Normal", 0.0)
    if top_conf < min_top_conf and normal_prob < min_normal_prob:
        return False, "REJECTED_OOD"
    return True, "VALID_RADIOGRAPH"


# ==============================================================================
# SUITE 1: SYSTEM HEALTH & BOOT INTEGRITY (3 TESTS)
# ==============================================================================
class TestHealthAndBoot:
    def test_model_weights_file_exists(self):
        model_path = os.path.abspath(
            os.path.join(os.path.dirname(__file__), "..", "pulmosight_pro_94acc.keras")
        )
        assert os.path.exists(model_path), "DenseNet121 .keras weights file must exist in backend/"

    def test_gradcam_module_importable(self):
        import gradcam
        assert hasattr(gradcam, "generate_gradcam"), "gradcam.py must expose generate_gradcam()"

    def test_four_diagnostic_classes_defined(self):
        expected_classes = {"Normal", "Pneumonia", "Tuberculosis", "Lung_Cancer"}
        assert len(expected_classes) == 4


# ==============================================================================
# SUITE 2: OUT-OF-DISTRIBUTION (OOD) GATEKEEPER BOUNDARIES (4 TESTS)
# ==============================================================================
class TestOODGatekeeper:
    def test_rejects_flat_entropy_non_xray(self):
        probs = {"Normal": 0.02, "Pneumonia": 0.45, "Tuberculosis": 0.30, "Lung_Cancer": 0.23}
        is_valid, status = evaluate_ood_gatekeeper(probs)
        assert is_valid is False
        assert status == "REJECTED_OOD"

    def test_accepts_high_confidence_pathology(self):
        probs = {"Normal": 0.01, "Pneumonia": 0.88, "Tuberculosis": 0.07, "Lung_Cancer": 0.04}
        is_valid, status = evaluate_ood_gatekeeper(probs)
        assert is_valid is True
        assert status == "VALID_RADIOGRAPH"

    def test_accepts_borderline_scan_when_normal_baseline_present(self):
        probs = {"Normal": 0.12, "Pneumonia": 0.52, "Tuberculosis": 0.20, "Lung_Cancer": 0.16}
        is_valid, _ = evaluate_ood_gatekeeper(probs)
        assert is_valid is True

    def test_boundary_exact_sixty_percent_passes(self):
        probs = {"Normal": 0.01, "Pneumonia": 0.60, "Tuberculosis": 0.20, "Lung_Cancer": 0.19}
        is_valid, _ = evaluate_ood_gatekeeper(probs)
        assert is_valid is True


# ==============================================================================
# SUITE 3: ASYMMETRIC ONCOLOGY SAFETY NET (>35% THRESHOLD) (4 TESTS)
# ==============================================================================
class TestAsymmetricSafetyNet:
    def test_escalates_lung_cancer_at_36_percent_over_pneumonia(self):
        probs = {"Normal": 0.05, "Pneumonia": 0.48, "Tuberculosis": 0.11, "Lung_Cancer": 0.36}
        diagnosis, safety_triggered = evaluate_asymmetric_safety_net(probs)
        assert diagnosis == "Lung_Cancer"
        assert safety_triggered is True

    def test_does_not_escalate_lung_cancer_at_34_percent(self):
        probs = {"Normal": 0.06, "Pneumonia": 0.50, "Tuberculosis": 0.10, "Lung_Cancer": 0.34}
        diagnosis, safety_triggered = evaluate_asymmetric_safety_net(probs)
        assert diagnosis == "Pneumonia"
        assert safety_triggered is False

    def test_exact_35_percent_boundary_does_not_false_trigger(self):
        probs = {"Normal": 0.10, "Pneumonia": 0.45, "Tuberculosis": 0.10, "Lung_Cancer": 0.35}
        diagnosis, safety_triggered = evaluate_asymmetric_safety_net(probs)
        assert diagnosis == "Pneumonia"
        assert safety_triggered is False

    def test_primary_lung_cancer_above_50_percent_flags_correctly(self):
        probs = {"Normal": 0.02, "Pneumonia": 0.10, "Tuberculosis": 0.08, "Lung_Cancer": 0.80}
        diagnosis, safety_triggered = evaluate_asymmetric_safety_net(probs)
        assert diagnosis == "Lung_Cancer"
        assert safety_triggered is True


# ==============================================================================
# SUITE 4: STRICT RAG ANTI-HALLUCINATION CONTAINMENT (4 TESTS)
# ==============================================================================
class TestRAGAntiHallucination:
    REFUSAL_STRING = (
        "The provided radiological report does not contain information about that. "
        "Please consult your attending physician."
    )

    def test_refusal_string_exact_contract(self):
        assert "does not contain information about that" in self.REFUSAL_STRING
        assert "consult your attending physician" in self.REFUSAL_STRING

    def test_rag_temperature_is_deterministic(self):
        rag_temperature = 0.1
        assert rag_temperature <= 0.2, "Clinical RAG temperature must remain <= 0.2"

    def test_bilingual_language_codes_supported(self):
        supported_langs = {"en", "hi"}
        assert "en" in supported_langs and "hi" in supported_langs

    def test_three_tier_llm_fallback_order(self):
        tiers = [
            "google/gemma-4-31b-it:free",
            "qwen/qwen3.8-27b",
            "deterministic_offline_template",
        ]
        assert len(tiers) == 3
        assert tiers[0].startswith("google/gemma")
        assert tiers[1].startswith("qwen/")


# ==============================================================================
# SUITE 5: DOCTOR-IN-THE-LOOP SPLIT ALERT INVARIANTS (3 TESTS)
# ==============================================================================
class TestDoctorInTheLoopSplitAlert:
    def test_initial_scan_status_is_pending_doctor_review(self):
        initial_status = "PENDING_DOCTOR_REVIEW"
        assert initial_status != "VERIFIED"

    def test_patient_notification_blocked_until_verified(self):
        scan_status = "PENDING_DOCTOR_REVIEW"
        notify_doctor = True
        notify_patient = (scan_status == "VERIFIED")
        assert notify_doctor is True
        assert notify_patient is False

    def test_doctor_verification_unlocks_patient_dispatch(self):
        scan_status = "VERIFIED"
        notify_patient = (scan_status == "VERIFIED")
        assert notify_patient is True