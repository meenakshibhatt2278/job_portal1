from django.contrib import admin

from .models import Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display   = ['id', 'title', 'company', 'location', 'employment_type',
                      'experience_required', 'salary', 'created_at']
    list_filter    = ['employment_type']
    search_fields  = ['title', 'company', 'location', 'required_skills']
    ordering       = ['-created_at']
