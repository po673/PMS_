from rest_framework import serializers
from .models import Hotel, RoomCategory, Room, Reservation, StaffRole, Staff, Expense

# 1. Hotel Serializer
class HotelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hotel
        fields = '__all__'


# 2. Room Category Serializer
class RoomCategorySerializer(serializers.ModelSerializer):
    # Foreign Key Details: Optional-a Hotel details-aiyum sethu kaatta idhu use aagum
    hotel_details = HotelSerializer(source='hotel', read_only=True)

    class Meta:
        model = RoomCategory
        fields = '__all__'


# 3. Room Serializer
class RoomSerializer(serializers.ModelSerializer):
    # Foreign Key Details: Room Type mathum Hotel details kaatta
    room_category_details = RoomCategorySerializer(source='room_category', read_only=True)
    hotel_details = HotelSerializer(source='hotel', read_only=True)

    class Meta:
        model = Room
        fields = '__all__'

class ReservationSerializer(serializers.ModelSerializer):

    room_category_details = RoomCategorySerializer(
        source="room_category",
        read_only=True
    )

    room_details = RoomSerializer(
        source="room",
        read_only=True
    )

    class Meta:
        model = Reservation
        fields = "__all__"


class StaffRoleSerializer(serializers.ModelSerializer):
    hotel_details = HotelSerializer(source="hotel", read_only=True)

    class Meta:
        model = StaffRole
        fields = "__all__"


class StaffSerializer(serializers.ModelSerializer):
    hotel_details = HotelSerializer(source="hotel", read_only=True)
    role_details = StaffRoleSerializer(source="role", read_only=True)

    class Meta:
        model = Staff
        fields = "__all__"


class ExpenseSerializer(serializers.ModelSerializer):
    hotel_details = HotelSerializer(source="hotel", read_only=True)

    class Meta:
        model = Expense
        fields = "__all__"


