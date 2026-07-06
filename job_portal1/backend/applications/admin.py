from django.contrib import admin

from .models import Application


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display  = ['id', 'resume', 'job', 'match_percentage', 'status', 'applied_at']
    list_filter   = ['status']
    search_fields = ['resume__name', 'job__title', 'job__company']
    ordering      = ['-applied_at']
