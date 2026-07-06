import json

from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.parsers import MultiPartParser, FormParser

from .models import Resume
from .serializers import ResumeSerializer
from .parser import extract_text_from_resume
from .ai_service import parse_resume_with_ai, analyze_ats_with_ai
from backend.utils import success_response, error_response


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


# ── Resume upload + AI parse + ATS analysis ────────────────────────────────────

class ResumeUploadView(generics.CreateAPIView):
    """
    POST /api/resumes/upload/

    Accepts multipart/form-data: name, email, resume (file .pdf/.docx)

    Response 201:
      {
        "success": true,
        "message": "Resume uploaded successfully",
        "data": {
            "resume_id":      <int>,
            "parsed_data":    { ... } | null,
            "ats_analysis":   { ats_score, summary, technical_skills, ... },
            "extraction_info": { "chars": <int>, "preview": "<300-char preview>" }
        }
      }
    """

    serializer_class   = ResumeSerializer
    permission_classes = [AllowAny]
    parser_classes     = [MultiPartParser, FormParser]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            return error_response(
                message="Validation failed",
                errors=serializer.errors,
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            resume = serializer.save()
        except Exception as e:
            return error_response(
                message="Failed to save resume",
                errors={"detail": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        # ── Step 1: Extract plain text ─────────────────────────────────────────
        print("\n" + "="*60)
        print(f"[ResumeUploadView] Processing resume ID={resume.id}, "
              f"file={resume.resume.name}")
        print("="*60)

        try:
            extracted_text = extract_text_from_resume(resume.resume.path)
        except Exception as e:
            extracted_text = ""
            print(f"[ResumeUploadView] ✗ Text extraction exception: {e}")

        char_count = len(extracted_text.strip())
        print(f"\n[ResumeUploadView] Extracted text: {char_count} chars")
        if char_count > 0:
            print(f"[ResumeUploadView] Preview (first 300 chars):\n"
                  f"{extracted_text[:300]}\n")
        else:
            print("[ResumeUploadView] ⚠ No text extracted — "
                  "resume may be scanned/image-only or text layer is absent.")

        # ── Step 2: Parse resume structure with Gemini ────────────────────────
        print("\n[ResumeUploadView] → Step 2: Parsing resume structure with Gemini...")
        parsed_data = parse_resume_with_ai(extracted_text)
        print(f"[ResumeUploadView] parse_resume result: "
              f"{'success' if parsed_data else 'null (AI skipped or failed)'}")

        # ── Step 3: ATS analysis with Gemini ──────────────────────────────────
        print("\n[ResumeUploadView] → Step 3: Running ATS analysis with Gemini...")
        ats_analysis = analyze_ats_with_ai(extracted_text)
        # analyze_ats_with_ai always returns a dict — never None
        print(f"[ResumeUploadView] ATS result: "
              f"ats_score={ats_analysis.get('ats_score')}, "
              f"ai_error={ats_analysis.get('_ai_error', 'none')}")
        print("="*60 + "\n")

        return success_response(
            message="Resume uploaded successfully",
            data={
                "resume_id":      resume.id,
                "parsed_data":    parsed_data,
                "ats_analysis":   ats_analysis,
                "extraction_info": {
                    "chars":   char_count,
                    "preview": extracted_text[:300] if char_count > 0 else "",
                },
            },
            status=status.HTTP_201_CREATED,
        )
