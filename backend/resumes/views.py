from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.parsers import MultiPartParser, FormParser

from .models import Resume
from .serializers import ResumeSerializer
from .parser import extract_text_from_resume
from .ai_service import parse_resume_with_ai, match_resume_with_job_python
from backend.utils import success_response, error_response
from jobs.models import Job
from jobs.serializers import JobSerializer


# ── List all resumes ───────────────────────────────────────────────────────────

class ResumeListView(generics.ListAPIView):
    queryset           = Resume.objects.all().order_by('-uploaded_at')
    serializer_class   = ResumeSerializer
    permission_classes = [AllowAny]


# ── Resume detail ──────────────────────────────────────────────────────────────

class ResumeDetailView(generics.RetrieveAPIView):
    queryset           = Resume.objects.all()
    serializer_class   = ResumeSerializer
    permission_classes = [AllowAny]


# ── Resume upload + parse + job matching ──────────────────────────────────────

class ResumeUploadView(generics.CreateAPIView):
    """
    POST /api/resumes/upload/

    Accepts multipart/form-data: name, email, resume (.pdf/.docx)

    Response 201:
      {
        "success": true,
        "message": "Resume uploaded successfully",
        "data": {
            "resume_id":        <int>,
            "parsed_data":      { name, email, phone, skills, ... } | null,
            "recommended_jobs": [
                {
                    "job":              { id, title, company, location, ... },
                    "match_percentage": 87,
                    "match_summary":    "Strong match: Python, Django found ..."
                },
                ...
            ],
            "extraction_info":  { "chars": <int>, "preview": "<300-char preview>" }
        }
      }

    NOTE: ATS analysis (ats_score, missing_skills, suggestions) is NOT returned
    here. It is generated on-demand via POST /api/jobs/ats-analysis/ when the
    user selects a specific job to compare against their resume.
    """

    serializer_class   = ResumeSerializer
    permission_classes = [AllowAny]
    parser_classes     = [MultiPartParser, FormParser]

    def create(self, request, *args, **kwargs):
        print("===== UPLOAD API HIT =====", flush=True)

        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print("Validation failed:", serializer.errors, flush=True)
            return error_response(
                message="Validation failed",
                errors=serializer.errors,
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            resume = serializer.save()
        except Exception as e:
            print(f"Resume save failed: {e}", flush=True)
            return error_response(
                message="Failed to save resume",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        print(f"Resume saved — id={resume.id}  file={resume.resume.name}", flush=True)

        # ── Step 1: Extract plain text ─────────────────────────────────────────
        print("\n" + "=" * 52, flush=True)
        print("Resume Upload Started", flush=True)
        print(f"Resume ID : {resume.id}", flush=True)
        print(f"File      : {resume.resume.name.split('/')[-1]}", flush=True)
        print("-" * 40, flush=True)

        print("STEP 1", flush=True)
        print("Before extract", flush=True)

        try:
            extracted_text = extract_text_from_resume(resume.resume.path)
        except Exception as e:
            import traceback as _tb
            extracted_text = ""
            print(f"Text extraction EXCEPTION: {type(e).__name__}: {e}", flush=True)
            _tb.print_exc()

        print("After extract", flush=True)

        char_count = len(extracted_text.strip())
        if char_count > 0:
            print(f"TEXT LENGTH: {char_count}", flush=True)
            print(f"PREVIEW: {extracted_text[:300]}", flush=True)
        else:
            print("WARNING: No text extracted.", flush=True)

        # ── Step 2: Parse resume structure ─────────────────────────────────────
        print("\nSTEP 2", flush=True)
        print("Before parse", flush=True)

        parsed_data = parse_resume_with_ai(extracted_text)

        print("After parse", flush=True)
        print(f"PARSED DATA type: {type(parsed_data)}", flush=True)
        print(f"PARSED DATA: {parsed_data}", flush=True)

        if parsed_data:
            print("Resume parsed successfully.", flush=True)
            print("\n" + "=" * 52, flush=True)
            print("PARSED RESUME DETAILS", flush=True)
            print("=" * 52, flush=True)
            print(f"  Name         : {parsed_data.get('name', 'N/A')}", flush=True)
            print(f"  Email        : {parsed_data.get('email', 'N/A')}", flush=True)
            print(f"  Phone        : {parsed_data.get('phone', 'N/A')}", flush=True)

            skills = parsed_data.get('skills', [])
            print(f"  Skills       : {', '.join(skills) if skills else 'N/A'}", flush=True)

            education = parsed_data.get('education', [])
            print(f"  Education    :", flush=True)
            if education:
                for edu in education:
                    deg  = edu.get('degree', '')
                    inst = edu.get('institution', '')
                    yr   = edu.get('year', '')
                    line = ' | '.join(filter(None, [deg, inst, yr]))
                    print(f"    - {line or 'N/A'}", flush=True)
            else:
                print("    - N/A", flush=True)

            experience = parsed_data.get('experience', [])
            print(f"  Experience   :", flush=True)
            if experience:
                for exp in experience:
                    role    = exp.get('title', '')
                    company = exp.get('company', '')
                    dur     = exp.get('duration', '')
                    line    = ' | '.join(filter(None, [role, company, dur]))
                    print(f"    - {line or 'N/A'}", flush=True)
            else:
                print("    - N/A", flush=True)

            projects = parsed_data.get('projects', [])
            print(f"  Projects     :", flush=True)
            if projects:
                for proj in projects:
                    print(f"    - {proj.get('name', 'N/A')}", flush=True)
            else:
                print("    - N/A", flush=True)

            certifications = parsed_data.get('certifications', [])
            print(f"  Certifications: {', '.join(certifications) if certifications else 'N/A'}",
                  flush=True)

            languages = parsed_data.get('languages', [])
            print(f"  Languages    : {', '.join(languages) if languages else 'N/A'}", flush=True)
            print("=" * 52, flush=True)
        else:
            print("WARNING: Parse returned None (AI may be unavailable)", flush=True)

        # ── Step 3: Lightweight job matching ───────────────────────────────────
        print("\nSTEP 3", flush=True)
        print("Before matching", flush=True)

        recommended_jobs = []

        if extracted_text.strip():
            jobs_qs = Job.objects.all()
            total   = jobs_qs.count()
            print(f"Total Jobs in DB: {total}", flush=True)

            if total == 0:
                print("No jobs available for recommendation.", flush=True)

            for job in jobs_qs:
                try:
                    job_data     = JobSerializer(job).data
                    match_result = match_resume_with_job_python(
                        extracted_text, job_data, parsed_data
                    )

                    pct            = match_result.get("match_percentage", 0)
                    matched_skills = match_result.get("matched_skills", [])
                    missing_skills = match_result.get("missing_skills", [])

                    print("-" * 41, flush=True)
                    print(f"Matching with {job.title}", flush=True)
                    print(f"Company         : {job.company}", flush=True)
                    print(f"ATS Match       : {pct}%", flush=True)
                    print(f"Matched Skills  : {matched_skills}", flush=True)
                    print(f"Missing Skills  : {missing_skills}", flush=True)
                    print("-" * 41, flush=True)

                    recommended_jobs.append({
                        "job":              job_data,
                        "match_percentage": pct,
                        "match_summary":    match_result.get("recommendation", ""),
                        "matched_skills":   matched_skills,
                        "missing_skills":   missing_skills,
                    })

                except Exception as e:
                    import traceback as _tb
                    print(f"Match EXCEPTION for '{job.title}': {type(e).__name__}: {e}", flush=True)
                    _tb.print_exc()
                    continue

            recommended_jobs.sort(
                key=lambda x: x["match_percentage"],
                reverse=True,
            )

        else:
            print("WARNING: Skipping matching — no text extracted.", flush=True)

        print("After matching", flush=True)
        print(f"MATCH COUNT: {len(recommended_jobs)}", flush=True)

        response_data = {
            "resume_id":        resume.id,
            "parsed_data":      parsed_data,
            "recommended_jobs": recommended_jobs,
            "extraction_info":  {
                "chars":   char_count,
                "preview": extracted_text[:300] if char_count > 0 else "",
            },
        }

        print(f"RESPONSE recommended_jobs count: {len(response_data['recommended_jobs'])}", flush=True)
        print(f"RESPONSE parsed_data type: {type(response_data['parsed_data'])}", flush=True)
        print("===== END =====", flush=True)

        return success_response(
            message="Resume uploaded successfully",
            data=response_data,
            status=status.HTTP_201_CREATED,
        )
