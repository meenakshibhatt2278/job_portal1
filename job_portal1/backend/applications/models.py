from django.db import models

from jobs.models import Job
from resumes.models import Resume


class Application(models.Model):

    class Status(models.TextChoices):
        APPLIED      = 'applied',      'Applied'
        SHORTLISTED  = 'shortlisted',  'Shortlisted'
        REJECTED     = 'rejected',     'Rejected'
        PENDING      = 'pending',      'Pending'

    # user is nullable — will be linked once authentication is implemented
    user             = models.IntegerField(null=True, blank=True)
    resume           = models.ForeignKey(
                           Resume,
                           on_delete=models.CASCADE,
                           related_name='applications',
                       )
    job              = models.ForeignKey(
                           Job,
                           on_delete=models.CASCADE,
                           related_name='applications',
                       )
    match_percentage = models.IntegerField(default=0)
    status           = models.CharField(
                           max_length=20,
                           choices=Status.choices,
                           default=Status.APPLIED,
                       )
    applied_at       = models.DateTimeField(auto_now_add=True)

    class Meta:
        # One resume can apply to the same job only once
        unique_together = ('resume', 'job')
        ordering        = ['-applied_at']

    def __str__(self):
        return f"{self.resume.name} → {self.job.title} [{self.status}]"
