from rest_framework import serializers
from .models import Gameya, Membership, Contribution

class GameyaSerializer(serializers.ModelSerializer):
    creator_username = serializers.CharField(source='creator.username', read_only=True)

    class Meta:
        model = Gameya
        fields = '__all__'
        read_only_fields = ['id', 'creator', 'creator_username', 'total_members', 'current_round', 'created_at']



class MembershipSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source='user.username', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_name = serializers.SerializerMethodField()
    gameya_name = serializers.CharField(source='gameya.name', read_only=True)

    class Meta:
        model = Membership
        fields = [
            'id',
            'user',
            'user_username',
            'user_email',
            'user_name',
            'gameya',
            'gameya_name',
            'joined_at',
            'is_active',
            'payout_order',
        ]

    def get_user_name(self, obj):
        """Return full name or username if no name is set"""
        return obj.user.get_full_name() or obj.user.username


class ContributionSerializer(serializers.ModelSerializer):
    member_username = serializers.CharField(source='membership.user.username', read_only=True)
    gameya_id = serializers.IntegerField(source='membership.gameya.id', read_only=True)

    class Meta:
        model = Contribution
        fields = [
            'id',
            'membership',
            'member_username',
            'gameya_id',
            'amount',
            'month',
            'paid_at',
            'confirmed',
        ]
