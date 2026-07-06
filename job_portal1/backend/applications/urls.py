from django.urls import path

from .views import (
    ApplicationListView,
    ApplicationDetailView,
    ApplyView,
    AutoApplyView,
)

urlpatterns = [
    path('',             ApplicationListView.as_view(),   name='application-list'),
    path('<int:pk>/',    ApplicationDetailView.as_view(), name='application-detail'),
    path('apply/',       ApplyView.as_view(),             name='application-apply'),
    path('auto-apply/',  AutoApplyView.as_view(),         name='application-auto-apply'),
]
