from collections import Counter

from django.db.models import Avg

from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from jobs.models import Job
from resumes.models import Resume
from applications.models import Application
from backend.utils import success_response, error_response


class DashboardView(APIView):
    """
    GET /api/dashboard/

    Response 200:
      {
        "success": true,
        "message": "Dashboard data retrieved successfully",
        "data": {
            "total_jobs":           <int>,
            "total_resumes":        <int>,
            "total_applications":   <int>,
            "average_ats_score":    <float>,
            "top_skills":           [{"skill": str, "count": int}, ...],
            "recent_applications":  [
                {
                    "applicant_name":   str,
                    "job_title":        str,
                    "match_percentage": int,
                    "status":           str,
                    "applied_at":       str  (ISO-8601)
                },
                ...  (latest 10)
            ]
        }
      }

    Response 500 if any DB operation fails.
    """

    permission_classes = [AllowAny]
    RECENT_LIMIT       = 10
    TOP_SKILLS_LIMIT   = 10

    def get(self, request):
        try:
            # ── Counts ─────────────────────────────────────────────────────────
            total_jobs         = Job.objects.count()
            total_resumes      = Resume.objects.count()
            total_applications = Application.objects.count()

            # ── Average match score ────────────────────────────────────────────
            avg_result    = Application.objects.aggregate(avg=Avg('match_percentage'))
            average_score = round(avg_result['avg'] or 0, 1)

            # ── Top skills from Job.required_skills ────────────────────────────
            skill_counter = Counter()
            for skills_text in Job.objects.values_list('required_skills', flat=True):
                if not skills_text:
                    continue
                for skill in skills_text.split(','):
                    skill = skill.strip()
                    if skill:
                        skill_counter[skill.lower()] += 1

            top_skills = [
                {"skill": skill, "count": count}
                for skill, count in skill_counter.most_common(self.TOP_SKILLS_LIMIT)
            ]

            # ── Recent applications ────────────────────────────────────────────
            recent_qs = (
                Application.objects
                .select_related('resume', 'job')
                .order_by('-applied_at')
                [:self.RECENT_LIMIT]
            )

            recent_applications = [
                {
                    "applicant_name":   app.resume.name,
                    "job_title":        app.job.title,
                    "match_percentage": app.match_percentage,
                    "status":           app.status,
                    "applied_at":       app.applied_at.isoformat(),
                }
                for app in recent_qs
            ]

        except Exception as e:
            return error_response(
                message="Failed to retrieve dashboard data.",
                errors={"detail": str(e)},
                status=500,
            )

        return success_response(
            message="Dashboard data retrieved successfully",
            data={
                "total_jobs":           total_jobs,
                "total_resumes":        total_resumes,
                "total_applications":   total_applications,
                "average_ats_score":    average_score,
                "top_skills":           top_skills,
                "recent_applications":  recent_applications,
            },
        )
