from django.contrib import admin

from .models import Resume


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display  = ['id', 'name', 'email', 'uploaded_at']
    search_fields = ['name', 'email']
    ordering      = ['-uploaded_at']
