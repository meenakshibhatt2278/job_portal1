from rest_framework import serializers

from jobs.serializers import JobSerializer
from resumes.serializers import ResumeSerializer
from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):
    """Full read serializer — includes nested job and resume detail."""
    job    = JobSerializer(read_only=True)
    resume = ResumeSerializer(read_only=True)

    class Meta:
        model  = Application
        fields = [
            'id',
            'user',
            'resume',
            'job',
            'match_percentage',
            'status',
            'applied_at',
        ]
        read_only_fields = ['id', 'applied_at']


class ApplicationCreateSerializer(serializers.Serializer):
    """Write serializer for the manual apply endpoint."""
    resume_id = serializers.IntegerField()
    job_id    = serializers.IntegerField()
