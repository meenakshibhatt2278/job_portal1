from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from .models import Job
from .serializers import JobSerializer
from resumes.models import Resume
from resumes.parser import extract_text_from_resume
from resumes.ai_service import match_resume_with_job
from backend.utils import success_response, error_response


# ── Job CRUD ───────────────────────────────────────────────────────────────────

class JobListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/jobs/   — list all jobs (200)
    POST /api/jobs/   — create a job  (201)
    """
    queryset           = Job.objects.all().order_by('-created_at')
    serializer_class   = JobSerializer
    permission_classes = [AllowAny]


class JobDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/jobs/<id>/   — retrieve (200)
    PUT    /api/jobs/<id>/   — full update (200)
    PATCH  /api/jobs/<id>/   — partial update (200)
    DELETE /api/jobs/<id>/   — delete (204)
    """
    queryset           = Job.objects.all()
    serializer_class   = JobSerializer
    permission_classes = [AllowAny]


# ── Job Matching ───────────────────────────────────────────────────────────────

class JobMatchView(APIView):
    """
    POST /api/jobs/match/<job_id>/

    Body: { "resume_id": <int> }

    Response 200:
      {
        "success": true,
        "message": "Match completed",
        "data": {
            "job":          { ...job fields... },
            "resume_id":    <int>,
            "match_result": { match_percentage, matched_skills, ... } | null
        }
      }

    Error responses: 400, 404, 500 — all in standard envelope.
    """

    permission_classes = [AllowAny]

    def post(self, request, job_id):

        # ── Fetch job ──────────────────────────────────────────────────────────
        try:
            job = Job.objects.get(pk=job_id)
        except Job.DoesNotExist:
            return error_response(
                message=f"Job with id {job_id} not found.",
                status=status.HTTP_404_NOT_FOUND,
            )

        # ── Validate resume_id ─────────────────────────────────────────────────
        resume_id = request.data.get("resume_id")
        if not resume_id:
            return error_response(
                message="resume_id is required in the request body.",
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ── Fetch resume ───────────────────────────────────────────────────────
        try:
            resume = Resume.objects.get(pk=resume_id)
        except Resume.DoesNotExist:
            return error_response(
                message=f"Resume with id {resume_id} not found.",
                status=status.HTTP_404_NOT_FOUND,
            )

        # ── Extract resume text ────────────────────────────────────────────────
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
                data={
                    "job":          job_data,
                    "resume_id":    resume.id,
                    "match_result": None,
                },
            )

        # ── AI matching ────────────────────────────────────────────────────────
        try:
            match_result = match_resume_with_job(extracted_text, job_data)
        except Exception as e:
            return error_response(
                message="AI matching failed unexpectedly.",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return success_response(
            message="Match completed successfully.",
            data={
                "job":          job_data,
                "resume_id":    resume.id,
                "match_result": match_result,
            },
        )
