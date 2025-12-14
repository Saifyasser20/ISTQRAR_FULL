from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from .models import Mentor, GrantApplication

@admin.register(Mentor)
class MentorAdmin(admin.ModelAdmin):
    list_display = ('user', 'expertise')
    search_fields = ('user__username',)

@admin.register(GrantApplication)
class GrantAdmin(admin.ModelAdmin):
    list_display = ('project_title', 'applicant', 'applicant_email', 'mentor', 'status', 'amount_requested', 'submitted_at', 'status_color')
    list_filter = ('status', 'submitted_at')
    search_fields = ('project_title', 'applicant__username', 'applicant__email', 'description')
    readonly_fields = ('submitted_at',)
    date_hierarchy = 'submitted_at'
    ordering = ('-submitted_at',)  # Show newest applications first
    
    fieldsets = (
        ('Application Information', {
            'fields': ('applicant', 'project_title', 'description', 'amount_requested', 'business_plan')
        }),
        ('Review Information', {
            'fields': ('status', 'mentor', 'submitted_at')
        }),
    )
    
    def applicant_email(self, obj):
        return obj.applicant.email
    applicant_email.short_description = 'Applicant Email'
    
    def status_color(self, obj):
        colors = {
            'PENDING': 'orange',
            'APPROVED': 'green',
            'REJECTED': 'red'
        }
        color = colors.get(obj.status, 'gray')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_color.short_description = 'Status'
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        # Show pending applications first for admins
        return qs.select_related('applicant', 'mentor__user')
    
    actions = ['approve_applications', 'reject_applications']
    
    def approve_applications(self, request, queryset):
        """Bulk approve grant applications"""
        from wallet.models import Wallet, Transaction
        from decimal import Decimal
        
        count = 0
        for application in queryset.filter(status='PENDING'):
            # Add grant amount to user's wallet
            wallet, _ = Wallet.objects.get_or_create(user=application.applicant)
            grant_amount = Decimal(str(application.amount_requested))
            wallet.balance += grant_amount
            wallet.save()
            
            # Create transaction record
            Transaction.objects.create(
                wallet=wallet,
                transaction_type='GRANT_DISBURSE',
                amount=grant_amount,
                reference_id=f"GRANT-{application.id}",
                description=f"Startup grant disbursement: {application.project_title}"
            )
            
            application.status = 'APPROVED'
            application.save()
            count += 1
        
        self.message_user(request, f'{count} application(s) approved successfully.')
    approve_applications.short_description = "Approve selected applications"
    
    def reject_applications(self, request, queryset):
        """Bulk reject grant applications"""
        count = queryset.filter(status='PENDING').update(status='REJECTED')
        self.message_user(request, f'{count} application(s) rejected.')
    reject_applications.short_description = "Reject selected applications"
