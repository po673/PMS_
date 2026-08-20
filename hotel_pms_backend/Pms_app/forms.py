from django import forms
from .models import Hotel, RoomCategory, Room, Reservation, StaffRole, Staff


class HotelForm(forms.ModelForm):

    class Meta:
        model = Hotel

        fields = [
            "hotel_name",
            "hotel_registration_code",
            "hotel_type",
            "star_rating",

            "official_email",
            "primary_phone_number",
            "alternate_phone_number",
            "official_website",

            "address_line_1",
            "address_line_2",
            "city",
            "state",
            "country",
            "pin_code",

            "general_manager_name",
            "manager_email",
            "manager_phone",
            "front_desk_number",

            "total_rooms",
            "total_floors",
            "standard_check_in_time",
            "standard_check_out_time",
            "default_currency",
            "gst_tax_registration_number",
            "applicable_tax",
            "property_status",
            "admin_username",
            "admin_password",
        ]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['admin_username'].required = False
        self.fields['admin_password'].required = False

        widgets = {
            "admin_username": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter admin username"
            }),
            "admin_password": forms.PasswordInput(attrs={
                "class": "form-control",
                "placeholder": "Enter admin password"
            }),

            # Hotel Information
            "hotel_name": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter hotel name"
            }),

            "hotel_registration_code": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter registration code"
            }),

            "hotel_type": forms.Select(attrs={
                "class": "form-control"
            }),

            "star_rating": forms.Select(
                choices=[
                    ("", "Select Star Rating"),
                    (1, "1 Star"),
                    (2, "2 Stars"),
                    (3, "3 Stars"),
                    (4, "4 Stars"),
                    (5, "5 Stars"),
                ],
                attrs={
                    "class": "form-control"
                }
            ),

            # Contact Information
            "official_email": forms.EmailInput(attrs={
                "class": "form-control",
                "placeholder": "Enter official email"
            }),

            "primary_phone_number": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter primary phone number"
            }),

            "alternate_phone_number": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter alternate phone number"
            }),

            "official_website": forms.URLInput(attrs={
                "class": "form-control",
                "placeholder": "https://example.com"
            }),

            # Address
            "address_line_1": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter address"
            }),

            "address_line_2": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter address line 2"
            }),

            "city": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter city"
            }),

            "state": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter state"
            }),

            "country": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter country"
            }),

            "pin_code": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter PIN code"
            }),

            # Management
            "general_manager_name": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter general manager name"
            }),

            "manager_email": forms.EmailInput(attrs={
                "class": "form-control",
                "placeholder": "Enter manager email"
            }),

            "manager_phone": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter manager phone"
            }),

            "front_desk_number": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter front desk number"
            }),

            # PMS Configuration
            "total_rooms": forms.NumberInput(attrs={
                "class": "form-control",
                "placeholder": "Enter total rooms",
                "min": 1
            }),

            "total_floors": forms.NumberInput(attrs={
                "class": "form-control",
                "placeholder": "Enter total floors",
                "min": 1
            }),

            "standard_check_in_time": forms.TimeInput(
                attrs={
                    "class": "form-control",
                    "type": "time"
                }
            ),

            "standard_check_out_time": forms.TimeInput(
                attrs={
                    "class": "form-control",
                    "type": "time"
                }
            ),

            "default_currency": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "INR"
            }),

            "gst_tax_registration_number": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter GST number"
            }),

            "applicable_tax": forms.NumberInput(attrs={
                "class": "form-control",
                "placeholder": "Enter tax percentage",
                "step": "0.01",
                "min": 0
            }),

            "property_status": forms.Select(attrs={
                "class": "form-control"
            }),
        }


class RoomCategoryForm(forms.ModelForm):
    hotel = forms.ModelChoiceField(
        queryset=Hotel.objects.all(),
        empty_label="Choose Hotel",
        widget=forms.Select(attrs={'class': 'form-control', 'required': 'required'})
    )

    class Meta:
        model = RoomCategory
        fields = [
            'hotel',
            'category_name',
            'category_code',
            'base_nightly_rate',
            'max_guest_capacity',
            'total_rooms',
            'category_description',
        ]
        widgets = {
            'category_name': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. Executive Deluxe Suite',
                'required': 'required'
            }),
            'category_code': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. DLX-01',
                'required': 'required'
            }),
            'base_nightly_rate': forms.NumberInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. 250.00',
                'step': '0.01',
                'required': 'required'
            }),
            'max_guest_capacity': forms.NumberInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. 3 Guests',
                'min': '1',
                'max': '10',
                'required': 'required'
            }),
            'total_rooms': forms.NumberInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. 15',
                'min': '1',
                'required': 'required'
            }),
            'category_description': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 3,
                'placeholder': 'Brief description of the room category highlights and luxury features...'
            }),
        }


class RoomForm(forms.ModelForm):
    hotel = forms.ModelChoiceField(
        queryset=Hotel.objects.all(),
        empty_label="Select Hotel",
        widget=forms.Select(attrs={'class': 'form-control', 'required': 'required', 'id': 'id_hotel'})
    )

    room_category = forms.ModelChoiceField(
        queryset=RoomCategory.objects.all(),
        empty_label="Select Room Category / Type",
        widget=forms.Select(attrs={'class': 'form-control', 'required': 'required', 'id': 'id_room_category'})
    )

    class Meta:
        model = Room
        fields = [
            'hotel',
            'room_number',
            'room_category',
            'floor',
            'max_guest_capacity',
            'nightly_price',
            'status',
            'remarks',
        ]
        widgets = {
            'room_number': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. 101 or Executive Suite A',
                'required': 'required'
            }),
            'floor': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. 1st Floor / Ground Floor',
                'required': 'required'
            }),
            'max_guest_capacity': forms.NumberInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. 2',
                'min': '1',
                'required': 'required'
            }),
            'nightly_price': forms.NumberInput(attrs={
                'class': 'form-control',
                'placeholder': 'e.g. 150.00',
                'step': '0.01',
                'required': 'required'
            }),
            'status': forms.Select(attrs={
                'class': 'form-control',
                'required': 'required'
            }),
            'remarks': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 3,
                'placeholder': 'Enter any special notes, maintenance remarks, or room features...'
            }),
        }



class ReservationForm(forms.ModelForm):

    class Meta:
        model = Reservation

        fields = [
            # Guest Details
            "full_name",
            "mobile_number",
            "email",
            "identity_proof_type",
            "identity_number",
            "address",

            # Room Details
            "room_category",
            "room",

            # Date & Time
            "check_in_date",
            "check_in_time",
            "check_out_date",
            "check_out_time",

            # Stay Details
            "nights_stay",
            "price_per_night",

            # Billing
            "room_subtotal",
            "gst_tax_percent",
            "gst_tax_amount",
            "discount_amount",
            "final_payable_amount",

            # Payment
            "payment_status",
            "payment_method",
        ]

        widgets = {

            # =========================
            # GUEST DETAILS
            # =========================

            "full_name": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter guest full name"
            }),

            "mobile_number": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "+91 9876543210"
            }),

            "email": forms.EmailInput(attrs={
                "class": "form-control",
                "placeholder": "guest@example.com"
            }),

            "identity_proof_type": forms.Select(attrs={
                "class": "form-select"
            }),

            "identity_number": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "Enter identity number"
            }),

            "address": forms.Textarea(attrs={
                "class": "form-control",
                "rows": 3,
                "placeholder": "Enter guest address"
            }),


            # =========================
            # ROOM DETAILS
            # =========================

            "room_category": forms.Select(attrs={
                "class": "form-select"
            }),

            "room": forms.Select(attrs={
                "class": "form-select"
            }),


            # =========================
            # DATE & TIME
            # =========================

            "check_in_date": forms.DateInput(attrs={
                "class": "form-control",
                "type": "date"
            }),

            "check_in_time": forms.TimeInput(attrs={
                "class": "form-control",
                "type": "time"
            }),

            "check_out_date": forms.DateInput(attrs={
                "class": "form-control",
                "type": "date"
            }),

            "check_out_time": forms.TimeInput(attrs={
                "class": "form-control",
                "type": "time"
            }),


            # =========================
            # STAY DETAILS
            # =========================

            "nights_stay": forms.NumberInput(attrs={
                "class": "form-control",
                "min": "1",
                "placeholder": "Number of nights"
            }),

            "price_per_night": forms.NumberInput(attrs={
                "class": "form-control",
                "step": "0.01",
                "placeholder": "0.00"
            }),


            # =========================
            # BILLING
            # =========================

            "room_subtotal": forms.NumberInput(attrs={
                "class": "form-control",
                "step": "0.01",
                "placeholder": "0.00"
            }),

            "gst_tax_percent": forms.NumberInput(attrs={
                "class": "form-control",
                "step": "0.01",
                "placeholder": "12"
            }),

            "gst_tax_amount": forms.NumberInput(attrs={
                "class": "form-control",
                "step": "0.01",
                "placeholder": "0.00"
            }),

            "discount_amount": forms.NumberInput(attrs={
                "class": "form-control",
                "step": "0.01",
                "placeholder": "0.00"
            }),

            "final_payable_amount": forms.NumberInput(attrs={
                "class": "form-control",
                "step": "0.01",
                "placeholder": "0.00"
            }),


            # =========================
            # PAYMENT
            # =========================

            "payment_status": forms.Select(attrs={
                "class": "form-select"
            }),

            "payment_method": forms.Select(attrs={
                "class": "form-select"
            }),
        }


class StaffRoleForm(forms.ModelForm):
    class Meta:
        model = StaffRole
        fields = [
            'hotel',
            'role_name',
            'role_code',
            'category_group',
            'description',
            'assigned_room_categories',
            'permissions',
        ]
        widgets = {
            'hotel': forms.Select(attrs={'class': 'form-control'}),
            'role_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'e.g. Senior Floor Manager'}),
            'role_code': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'e.g. ROLE-FLR-MGR'}),
            'category_group': forms.Select(attrs={'class': 'form-control'}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 3, 'placeholder': 'Brief description...'}),
        }


class StaffForm(forms.ModelForm):
    class Meta:
        model = Staff
        fields = [
            'hotel',
            'role',
            'full_name',
            'email',
            'phone_number',
            'assigned_categories_text',
            'shift',
            'status',
            'duty_notes',
        ]
        widgets = {
            'hotel': forms.Select(attrs={'class': 'form-control'}),
            'role': forms.Select(attrs={'class': 'form-control'}),
            'full_name': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Full Name'}),
            'email': forms.EmailInput(attrs={'class': 'form-control', 'placeholder': 'email@example.com'}),
            'phone_number': forms.TextInput(attrs={'class': 'form-control', 'placeholder': '+91 9876543210'}),
            'assigned_categories_text': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Assigned room categories'}),
            'shift': forms.Select(attrs={'class': 'form-control'}),
            'status': forms.Select(attrs={'class': 'form-control'}),
            'duty_notes': forms.Textarea(attrs={'class': 'form-control', 'rows': 3}),
        }


