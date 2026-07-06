from django.urls import path

from .views import ResumeListView, ResumeDetailView, ResumeUploadView

urlpatterns = [
    path('',           ResumeListView.as_view(),   name='resume-list'),
    path('<int:pk>/',  ResumeDetailView.as_view(), name='resume-detail'),
    path('upload/',    ResumeUploadView.as_view(), name='resume-upload'),
]
