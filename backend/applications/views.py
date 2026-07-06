from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from jobs.models import Job
from jobs.serializers import JobSerializer
from resumes.models import Resume
from resumes.parser import extract_text_from_resume
from resumes.ai_service import match_resume_with_job
from backend.utils import success_response, error_response

from .models import Application
from .serializers import ApplicationSerializer, ApplicationCreateSerializer


# ── List all applications ──────────────────────────────────────────────────────

class ApplicationListView(generics.ListAPIView):
    """
    GET /api/applications/
    Returns all applications ordered by most recent first.

    Response 200: standard DRF list (array of application objects)
    """
    queryset           = Application.objects.all()
    serializer_class   = ApplicationSerializer
    permission_classes = [AllowAny]


# ── Application detail ─────────────────────────────────────────────────────────

class ApplicationDetailView(generics.RetrieveAPIView):
    """
    GET /api/applications/<id>/
    Returns a single application with nested job and resume.

    Response 200 | 404
    """
    queryset           = Application.objects.all()
    serializer_class   = ApplicationSerializer
    permission_classes = [AllowAny]


# ── Manual apply ───────────────────────────────────────────────────────────────

class ApplyView(APIView):
    """
    POST /api/applications/apply/

    Body: { "resume_id": 1, "job_id": 3 }

    Response 201:
      {
        "success": true,
        "message": "Applied successfully",
        "data": {
            "application_id": <int>,
            "match_result":   { ... } | null
        }
      }

    Error responses: 400, 404, 409, 500
    """
    permission_classes = [AllowAny]

    def post(self, request):

        # ── Input validation ───────────────────────────────────────────────────
        serializer = ApplicationCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return error_response(
                message="Validation failed",
                errors=serializer.errors,
                status=status.HTTP_400_BAD_REQUEST,
            )

        resume_id = serializer.validated_data['resume_id']
        job_id    = serializer.validated_data['job_id']

        # ── Fetch resume ───────────────────────────────────────────────────────
        try:
            resume = Resume.objects.get(pk=resume_id)
        except Resume.DoesNotExist:
            return error_response(
                message=f"Resume with id {resume_id} not found.",
                status=status.HTTP_404_NOT_FOUND,
            )

        # ── Fetch job ──────────────────────────────────────────────────────────
        try:
            job = Job.objects.get(pk=job_id)
        except Job.DoesNotExist:
            return error_response(
                message=f"Job with id {job_id} not found.",
                status=status.HTTP_404_NOT_FOUND,
            )

        # ── Duplicate check ────────────────────────────────────────────────────
        if Application.objects.filter(resume=resume, job=job).exists():
            return error_response(
                message="You have already applied to this job with this resume.",
                status=status.HTTP_409_CONFLICT,
            )

        # ── Extract text ───────────────────────────────────────────────────────
        try:
            extracted_text = extract_text_from_resume(resume.resume.path)
        except Exception as e:
            return error_response(
                message="Failed to extract text from resume file.",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        # ── AI match ───────────────────────────────────────────────────────────
        try:
            job_data     = JobSerializer(job).data
            match_result = match_resume_with_job(extracted_text, job_data)
        except Exception as e:
            match_result = None
            print(f"[ApplyView] AI match failed: {e}")

        match_percentage = match_result.get('match_percentage', 0) if match_result else 0

        # ── Save application ───────────────────────────────────────────────────
        try:
            application = Application.objects.create(
                resume           = resume,
                job              = job,
                match_percentage = match_percentage,
                status           = Application.Status.APPLIED,
            )
        except Exception as e:
            return error_response(
                message="Failed to save application.",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return success_response(
            message="Applied successfully",
            data={
                "application_id": application.id,
                "match_result":   match_result,
            },
            status=status.HTTP_201_CREATED,
        )


# ── Auto apply ─────────────────────────────────────────────────────────────────

class AutoApplyView(APIView):
    """
    POST /api/applications/auto-apply/

    Body: { "resume_id": 1 }

    Applies automatically to every job where match_percentage >= 80.
    Skips jobs already applied to. Never creates duplicate applications.

    Response 200:
      {
        "success": true,
        "message": "Auto Apply Completed",
        "data": {
            "total_jobs":   <int>,
            "matched_jobs": <int>,
            "applied_jobs": [ { job_id, title, company, match_percentage } ]
        }
      }

    Error responses: 400, 404, 422, 500
    """
    permission_classes = [AllowAny]
    MATCH_THRESHOLD    = 70   # Jobs with match_percentage >= 70 are eligible

    def post(self, request):

        # ── Validate resume_id ─────────────────────────────────────────────────
        resume_id = request.data.get('resume_id')
        if not resume_id:
            return error_response(
                message="resume_id is required.",
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            resume_id = int(resume_id)
        except (TypeError, ValueError):
            return error_response(
                message="resume_id must be a valid integer.",
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ── Allow frontend to override threshold (must be 70–98) ───────────────
        try:
            threshold = int(request.data.get('threshold', self.MATCH_THRESHOLD))
            threshold = max(70, min(98, threshold))   # clamp to valid range
        except (TypeError, ValueError):
            threshold = self.MATCH_THRESHOLD

        # ── Fetch resume ───────────────────────────────────────────────────────
        try:
            resume = Resume.objects.get(pk=resume_id)
        except Resume.DoesNotExist:
            return error_response(
                message=f"Resume with id {resume_id} not found.",
                status=status.HTTP_404_NOT_FOUND,
            )

        # ── Extract text once ──────────────────────────────────────────────────
        try:
            extracted_text = extract_text_from_resume(resume.resume.path)
        except Exception as e:
            return error_response(
                message="Failed to extract text from resume file.",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        if not extracted_text:
            return error_response(
                message="Could not extract text from the resume file.",
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

        # ── Already-applied ids (duplicate guard) ──────────────────────────────
        already_applied = set(
            Application.objects
            .filter(resume=resume)
            .values_list('job_id', flat=True)
        )

        jobs         = Job.objects.all()
        total_jobs   = jobs.count()
        applied_jobs = []
        skipped_jobs = 0   # jobs below threshold

        for job in jobs:
            if job.id in already_applied:
                print(f"[AutoApplyView] ↷ Already applied to '{job.title}' — skipping",
                      flush=True)
                continue

            try:
                job_data     = JobSerializer(job).data
                print(f"[AutoApplyView] Matching '{job.title}' (id={job.id})...", flush=True)
                match_result = match_resume_with_job(extracted_text, job_data)
            except Exception as e:
                print(f"[AutoApplyView] ✗ Exception matching job {job.id}: {e}", flush=True)
                skipped_jobs += 1
                continue

            if not match_result:
                print(f"[AutoApplyView] ✗ No match result for '{job.title}' (AI failed)",
                      flush=True)
                skipped_jobs += 1
                continue

            match_percentage = match_result.get('match_percentage', 0)

            if match_percentage >= threshold:
                try:
                    Application.objects.create(
                        resume           = resume,
                        job              = job,
                        match_percentage = match_percentage,
                        status           = Application.Status.APPLIED,
                    )
                    applied_jobs.append({
                        "job_id":           job.id,
                        "title":            job.title,
                        "company":          job.company,
                        "match_percentage": match_percentage,
                    })
                    print(f"[AutoApplyView] ✓ Applied to '{job.title}' ({match_percentage}%)",
                          flush=True)
                except Exception as e:
                    print(f"[AutoApplyView] ✗ DB save failed for '{job.title}': {e}",
                          flush=True)
                    skipped_jobs += 1
                    continue
            else:
                skipped_jobs += 1
                print(f"[AutoApplyView] ✗ Skipped '{job.title}' — "
                      f"{match_percentage}% < {threshold}%", flush=True)

        eligible_jobs = len(applied_jobs)
        print(f"[AutoApplyView] Done — applied={eligible_jobs}, "
              f"skipped={skipped_jobs}, total={total_jobs}", flush=True)

        return success_response(
            message="Auto Apply Completed",
            data={
                "total_jobs":    total_jobs,
                "eligible_jobs": eligible_jobs,
                "applied_jobs":  applied_jobs,
                "skipped_jobs":  skipped_jobs,
            },
        )
