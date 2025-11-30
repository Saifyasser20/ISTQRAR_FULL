from django.shortcuts import render
from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from decimal import Decimal
from django.db import transaction
from users.utils import update_trust_score
from .models import Gameya, Membership, Contribution
from .serializers import GameyaSerializer, MembershipSerializer, ContributionSerializer
from wallet.models import Wallet, Transaction
from django.utils import timezone
# Create your views here.

class IsCreatorOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.creator == request.user or request.user.is_superuser

class GameyaViewSet(viewsets.ModelViewSet):
    queryset=Gameya.objects.all().order_by('-created_at')
    serializer_class=GameyaSerializer
    permission_classes= [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        # Only admins (staff or superuser) can create Gameyas
        if not (self.request.user.is_staff or self.request.user.is_superuser):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only admins can create a Gameya.")

        # If allowed, create normally
        serializer.save(
            creator=self.request.user,
            total_members=0,
            current_round=1
        )

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def join(self, request, pk=None):
        gameya = self.get_object()

        if gameya.max_members and gameya.total_members >= gameya.max_members:
            return Response({'detail': 'This Gameya is full.'}, status=status.HTTP_400_BAD_REQUEST)
        
        membership, created = Membership.objects.get_or_create(
            user=request.user,
            gameya=gameya,
            defaults={'is_active': True,
                      'payout_order': gameya.total_members + 1}
        )
        if not created and membership.is_active:
            return Response({'detail': 'You have already joined this Gameya.'}, status=status.HTTP_400_BAD_REQUEST)
        if not created:
            membership.is_active = True
            membership.save()

        gameya.total_members = gameya.memberships.filter(is_active=True).count()
        gameya.save()

        return Response(
            MembershipSerializer(membership).data,
            status=status.HTTP_201_CREATED
        )
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def leave(self,request,pk=None):
        gameya=self.get_object()
        try:
            membership=Membership.objects.get(user=request.user,gameya=gameya,is_active=True)
        except Membership.DoesNotExist:
            return Response({'detail':'You are not an active member of this Gameya.'},status=status.HTTP_400_BAD_REQUEST)
        membership.is_active=False
        membership.save()
        gameya.total_members=gameya.memberships.filter(is_active=True).count()
        gameya.save()
        update_trust_score(request.user, -10)
        return Response({'detail':'You have left the Gameya.'},status=status.HTTP_200_OK)
    
        @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
        def contribute(self, request, pk=None):
            gameya = self.get_object()

            # Check active membership
            try:
                membership = Membership.objects.get(user=request.user, gameya=gameya, is_active=True)
            except Membership.DoesNotExist:
                return Response(
                    {"detail": "You are not an active member of this Gameya."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            wallet, _ = Wallet.objects.get_or_create(user=request.user)

            amount = gameya.contribution_amount
            month = request.data.get("month", gameya.current_round)

            # Prevent duplicate contribution
            if Contribution.objects.filter(
                membership=membership,
                month=month,
                confirmed=True
            ).exists():
                return Response(
                    {"detail": "You have already contributed for this month."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Check wallet balance
            if wallet.balance < amount:
                return Response(
                    {"detail": "Insufficient wallet balance."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Atomic transaction block
            with transaction.atomic():

                # Deduct funds
                wallet.balance = wallet.balance - amount
                wallet.save()

                # Log transaction
                Transaction.objects.create(
                    wallet=wallet,
                    transaction_type="CONTRIBUTION",
                    amount=amount,
                    reference_id=f"GAMEYA-{gameya.id}-ROUND-{month}",
                    description=f"Contribution for Gameya {gameya.name}, month {month}",
                )

                # Create contribution record
                contribution = Contribution.objects.create(
                    membership=membership,
                    amount=amount,
                    month=month,
                    confirmed=True,
                )

            # Increase trust score for successful payment
            update_trust_score(request.user, +5)

            return Response(
                ContributionSerializer(contribution).data,
                status=status.HTTP_201_CREATED
            )

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def payout(self, request, pk=None):
        gameya = self.get_object()
        if gameya.creator != request.user and not request.user.is_superuser:
            return Response(
                {"detail": "Only the Gameya creator or admin can trigger payout."},
                status=status.HTTP_403_FORBIDDEN,
            )
        try:
            target_membership = Membership.objects.get(
                gameya=gameya,
                payout_order=gameya.current_round,
                is_active=True
            )
        except Membership.DoesNotExist:
            return Response(
                {"detail": "No active member found for the current payout order."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        active_members=gameya.memberships.filter(is_active=True).count()
        pot=gameya.contribution_amount * Decimal(active_members)

        wallet, _ = Wallet.objects.get_or_create(user=target_membership.user)
        with transaction.atomic():
            wallet.balance = wallet.balance + pot
            wallet.save()

            Transaction.objects.create(
                wallet=wallet,
                transaction_type='PAYOUT',
                amount=pot,
                reference_id=f"GAMEYA-{gameya.id}-ROUND-{gameya.current_round}",
                description=f"Payout for Gameya {gameya.name}, round {gameya.current_round}",
            )

            # move to next round or complete
            if gameya.current_round >= gameya.duration_months:
                gameya.status = 'COMPLETED'
            else:
                gameya.current_round += 1
            gameya.save()

        return Response(
            {
                "detail": "Payout completed.",
                "round": gameya.current_round,
                "amount": pot,
                "beneficiary": target_membership.user.username,
            },
            status=status.HTTP_200_OK,
        )
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_gameyas(self, request):
        memberships = Membership.objects.filter(user=request.user, is_active=True)

        # Get all related Gameyas
        gameyas = [m.gameya for m in memberships]

        data = []
        for m in memberships:
            gameya = m.gameya

            # Check if user contributed this month
            contributed_this_month = Contribution.objects.filter(
                membership=m,
                month=gameya.current_round,
                confirmed=True
            ).exists()

            data.append({
                "gameya_id": gameya.id,
                "gameya_name": gameya.name,
                "joined_at": m.joined_at,
                "payout_order": m.payout_order,
                "current_round": gameya.current_round,
                "total_members": gameya.total_members,
                "max_members": gameya.max_members,
                "status": gameya.status,
                "contributed_this_month": contributed_this_month,
            })

        return Response(data)

    @action(detail=True, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def contribution_history(self, request, pk=None):
        gameya = self.get_object()

        # Get membership
        try:
            membership = Membership.objects.get(user=request.user, gameya=gameya)
        except Membership.DoesNotExist:
            return Response({"detail": "You are not a member of this Gameya."}, status=400)

        # Get all contributions for that membership
        contributions = Contribution.objects.filter(
            membership=membership
        ).order_by('-month')

        data = [
            {
                "month": c.month,
                "date": c.paid_at.date(),
                "amount": str(c.amount),
                "status": "Paid" if c.confirmed else "Pending"
            }
            for c in contributions
        ]

        return Response({
            "gameya_id": gameya.id,
            "gameya_name": gameya.name,
            "contribution_history": data
        })

    @action(detail=True, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def members(self, request, pk=None):
        """Get all members of a Gameya (admin only)"""
        gameya = self.get_object()
        
        # Check if user is admin or creator
        if not (request.user.is_staff or request.user.is_superuser or gameya.creator == request.user):
            return Response(
                {"detail": "Only admins or Gameya creator can view members."},
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Get all active memberships
        memberships = Membership.objects.filter(
            gameya=gameya,
            is_active=True
        ).select_related('user').order_by('payout_order')
        
        serializer = MembershipSerializer(memberships, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def active(self, request):
        memberships = Membership.objects.filter(user=request.user, is_active=True)

        results = []

        for m in memberships:
            g = m.gameya

            # Calculate next payout date (if you plan payouts monthly)
            next_payout_date = None
            if g.next_payout_date:
                next_payout_date = g.next_payout_date
            elif g.start_date:
                # Calculate based on current round (next payout is for current round)
                next_payout_date = g.start_date + timezone.timedelta(days=30 * g.current_round)

            # Check if user contributed for the current round
            contributed_for_current_round = Contribution.objects.filter(
                membership=m,
                month=g.current_round,
                confirmed=True
            ).exists()
            
            # Determine if button should be enabled/disabled
            today = timezone.now().date()
            contributed_this_month = contributed_for_current_round
            
            # If payout date has passed, check if they need to pay for the next round
            if next_payout_date and next_payout_date <= today:
                # Payout date has arrived - check if next round exists and if they've paid for it
                if g.current_round < g.duration_months:
                    next_round = g.current_round + 1
                    # Check if they've paid for the next round
                    paid_for_next_round = Contribution.objects.filter(
                        membership=m,
                        month=next_round,
                        confirmed=True
                    ).exists()
                    # Enable button if they haven't paid for next round yet
                    contributed_this_month = paid_for_next_round
                else:
                    # All rounds complete
                    contributed_this_month = True

            results.append({
                "gameya_id": g.id,
                "gameya_name": g.name,
                "monthly_amount": str(g.contribution_amount),
                "total_amount": str(g.contribution_amount * g.duration_months),

                "current_round": g.current_round,
                "duration_months": g.duration_months,

                "progress": f"{g.current_round}/{g.duration_months}",

                # Show "Your Payout Next" if user payout_order == current_round
                "is_user_next": m.payout_order == g.current_round,

                "payout_order": m.payout_order,

                "max_members": g.max_members,
                "total_members": g.total_members,

                "next_payout_date": next_payout_date,
                "contributed_this_month": contributed_this_month,
            })

        return Response(results)
    
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def contribute(self, request, pk=None):

        gameya = self.get_object()

        try:
            membership = Membership.objects.get(user=request.user, gameya=gameya, is_active=True)
        except Membership.DoesNotExist:
            return Response(
                {'detail': 'You are not an active member of this Gameya.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        wallet, _ = Wallet.objects.get_or_create(user=request.user)

        amount = gameya.contribution_amount
        month = request.data.get('month', gameya.current_round)

        # ✔ Prevent duplicate contributions
        if Contribution.objects.filter(
            membership=membership,
            month=month,
            confirmed=True
        ).exists():
            return Response(
                {"detail": "You have already contributed for this month."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ✔ Check balance
        if wallet.balance < amount:
            return Response(
                {"detail": "Insufficient wallet balance."},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            # Withdraw
            wallet.balance -= amount
            wallet.save()

            # Log transaction
            Transaction.objects.create(
                wallet=wallet,
                transaction_type='CONTRIBUTION',
                amount=amount,
                reference_id=f"GAMEYA-{gameya.id}-ROUND-{month}",
                description=f"Contribution for Gameya {gameya.name}, month {month}",
            )

            # Create contribution
            contribution = Contribution.objects.create(
                membership=membership,
                amount=amount,
                month=month,
                confirmed=True,
            )

            # Check if all active members have contributed for the current round
            active_memberships = gameya.memberships.filter(is_active=True)
            total_active_members = active_memberships.count()
            
            # Count how many members have contributed for the current round
            members_contributed = 0
            for mem in active_memberships:
                if Contribution.objects.filter(
                    membership=mem,
                    month=gameya.current_round,
                    confirmed=True
                ).exists():
                    members_contributed += 1
            
            # If all members have contributed, advance to next round
            if members_contributed >= total_active_members and total_active_members > 0:
                if gameya.current_round < gameya.duration_months:
                    gameya.current_round += 1
                    # Update next payout date for the new round (next payout is for current_round)
                    if gameya.start_date:
                        gameya.next_payout_date = gameya.start_date + timezone.timedelta(days=30 * gameya.current_round)
                    gameya.save()
                elif gameya.current_round >= gameya.duration_months:
                    # All rounds completed
                    gameya.status = 'COMPLETED'
                    gameya.next_payout_date = None
                    gameya.save()

        # increase trust score
        update_trust_score(request.user, +5)

        return Response(
            {
                **ContributionSerializer(contribution).data,
                "gameya_updated": True,
                "new_round": gameya.current_round,
                "gameya_status": gameya.status,
            },
            status=status.HTTP_201_CREATED,
        )


class MembershipViewSet(viewsets.ReadOnlyModelViewSet):
    queryset=Membership.objects.all().select_related('user', 'gameya')
    serializer_class=MembershipSerializer
    permission_classes=[permissions.IsAuthenticated]

class ContributionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset=Contribution.objects.all().select_related('membership', 'membership__user', 'membership__gameya')
    serializer_class=ContributionSerializer
    permission_classes=[permissions.IsAuthenticated]

    


