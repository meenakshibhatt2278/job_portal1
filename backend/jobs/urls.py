from django.urls import path
from .views import JobListCreateView, JobDetailView, JobMatchView, JobATSAnalysisView

urlpatterns = [
    path('',                    JobListCreateView.as_view(),  name='job-list-create'),
    path('<int:pk>/',           JobDetailView.as_view(),      name='job-detail'),
    path('match/<int:job_id>/', JobMatchView.as_view(),       name='job-match'),
    path('ats-analysis/',       JobATSAnalysisView.as_view(), name='job-ats-analysis'),
]
