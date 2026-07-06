from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from .models import Job
from .serializers import JobSerializer
from resumes.models import Resume
from resumes.parser import extract_text_from_resume
from resumes.ai_service import match_resume_with_job_python, analyze_ats_with_ai
from backend.utils import success_response, error_response


# ── Job CRUD ───────────────────────────────────────────────────────────────────

class JobListCreateView(generics.ListCreateAPIView):
    queryset           = Job.objects.all().order_by('-created_at')
    serializer_class   = JobSerializer
    permission_classes = [AllowAny]


class JobDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset           = Job.objects.all()
    serializer_class   = JobSerializer
    permission_classes = [AllowAny]


# ── Per-job lightweight match ──────────────────────────────────────────────────

class JobMatchView(APIView):
    """POST /api/jobs/match/<job_id>/  —  kept for backwards compatibility."""

    permission_classes = [AllowAny]

    def post(self, request, job_id):
        try:
            job = Job.objects.get(pk=job_id)
        except Job.DoesNotExist:
            return error_response(
                message=f"Job with id {job_id} not found.",
                status=status.HTTP_404_NOT_FOUND,
            )

        resume_id = request.data.get("resume_id")
        if not resume_id:
            return error_response(
                message="resume_id is required in the request body.",
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            resume = Resume.objects.get(pk=resume_id)
        except Resume.DoesNotExist:
            return error_response(
                message=f"Resume with id {resume_id} not found.",
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            extracted_text = extract_text_from_resume(resume.resume.path)
        except Exception as e:
            return error_response(
                message="Failed to extract text from resume file.",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        job_data = JobSerializer(job).data

        if not extracted_text:
            return success_response(
                message="Match completed — no text could be extracted from the resume.",
                data={"job": job_data, "resume_id": resume.id, "match_result": None},
            )

        try:
            match_result = match_resume_with_job_python(extracted_text, job_data)
        except Exception as e:
            return error_response(
                message="Python ATS matching failed unexpectedly.",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return success_response(
            message="Match completed successfully.",
            data={"job": job_data, "resume_id": resume.id, "match_result": match_result},
        )


# ── ATS analysis for a specific resume vs a specific job ──────────────────────

class JobATSAnalysisView(APIView):
    """
    POST /api/jobs/ats-analysis/

    Body: { "resume_id": <int>, "job_id": <int> }

    Generates a detailed ATS report by comparing the resume text against the
    selected job description using Gemini AI.

    Response 200:
      {
        "success": true,
        "data": {
            "job":           { id, title, company, ... },
            "resume_id":     <int>,
            "ats_analysis":  {
                "ats_score":        <int 0-100>,
                "summary":          "...",
                "technical_skills": [...],
                "soft_skills":      [...],
                "missing_skills":   [...],
                "strengths":        [...],
                "weaknesses":       [...],
                "suggestions":      [...],
                "eligibility":      "Eligible" | "Partially Eligible" | "Not Eligible"
            }
        }
      }
    """

    permission_classes = [AllowAny]

    def post(self, request):
        resume_id = request.data.get("resume_id")
        job_id    = request.data.get("job_id")

        if not resume_id or not job_id:
            return error_response(
                message="Both resume_id and job_id are required.",
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ── Fetch objects ──────────────────────────────────────────────────────
        try:
            resume = Resume.objects.get(pk=resume_id)
        except Resume.DoesNotExist:
            return error_response(
                message=f"Resume with id {resume_id} not found.",
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            job = Job.objects.get(pk=job_id)
        except Job.DoesNotExist:
            return error_response(
                message=f"Job with id {job_id} not found.",
                status=status.HTTP_404_NOT_FOUND,
            )

        # ── Extract resume text ────────────────────────────────────────────────
        try:
            extracted_text = extract_text_from_resume(resume.resume.path)
        except Exception as e:
            return error_response(
                message="Failed to extract text from resume.",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        if not extracted_text or not extracted_text.strip():
            return error_response(
                message="No text could be extracted from the resume file.",
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

        # ── Build job description string for ATS context ───────────────────────
        job_description = (
            f"Job Title: {job.title}\n"
            f"Company: {job.company}\n"
            f"Location: {job.location}\n"
            f"Employment Type: {job.employment_type}\n"
            f"Experience Required: {job.experience_required}\n"
            f"Required Skills: {job.required_skills}\n\n"
            f"Job Description:\n{job.description}"
        )

        print(f"\n[JobATSAnalysisView] ATS analysis — "
              f"resume_id={resume_id}, job_id={job_id}, job='{job.title}'", flush=True)

        # ── Call Gemini ATS with job description context ───────────────────────
        # analyze_ats_with_ai() already accepts an optional job_description param
        try:
            ats_result = analyze_ats_with_ai(extracted_text, job_description)
        except Exception as e:
            return error_response(
                message="AI ATS analysis failed.",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        # ── Derive eligibility from score ──────────────────────────────────────
        score = ats_result.get("ats_score", 0)
        if score >= 75:
            eligibility = "Eligible"
        elif score >= 50:
            eligibility = "Partially Eligible"
        else:
            eligibility = "Not Eligible"

        ats_result["eligibility"] = eligibility

        print(f"[JobATSAnalysisView] ✓ ats_score={score}, "
              f"eligibility={eligibility}", flush=True)

        return success_response(
            message="ATS analysis completed.",
            data={
                "job":          JobSerializer(job).data,
                "resume_id":    resume.id,
                "ats_analysis": ats_result,
            },
        )
