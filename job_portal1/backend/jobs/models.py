from django.db import models


class Job(models.Model):

    class EmploymentType(models.TextChoices):
        FULL_TIME  = 'full_time',  'Full Time'
        PART_TIME  = 'part_time',  'Part Time'
        CONTRACT   = 'contract',   'Contract'
        INTERNSHIP = 'internship', 'Internship'
        FREELANCE  = 'freelance',  'Freelance'

    title               = models.CharField(max_length=200)
    company             = models.CharField(max_length=200)
    location            = models.CharField(max_length=200)
    description         = models.TextField()
    required_skills     = models.TextField(
                              blank=True,
                              help_text="Comma-separated list of required skills"
                          )
    salary              = models.CharField(max_length=100, blank=True)
    employment_type     = models.CharField(
                              max_length=20,
                              choices=EmploymentType.choices,
                              default=EmploymentType.FULL_TIME,
                          )
    experience_required = models.CharField(
                              max_length=100,
                              blank=True,
                              help_text="e.g. '2+ years', 'Entry level'"
                          )
    created_at          = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} — {self.company}"
