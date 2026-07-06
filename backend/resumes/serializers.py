import os

from rest_framework import serializers

from .models import Resume

ALLOWED_EXTENSIONS = {'.pdf', '.docx'}


class ResumeSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Resume
        fields = ['id', 'name', 'email', 'resume', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_at']

    def validate_resume(self, file):
        """Reject any file that is not a PDF or DOCX before it is saved."""
        _, ext = os.path.splitext(file.name)
        if ext.lower() not in ALLOWED_EXTENSIONS:
            raise serializers.ValidationError(
                f"Unsupported file type '{ext}'. Only .pdf and .docx files are accepted."
            )
        return file
