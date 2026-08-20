from decimal import Decimal
from django.db import models

class Hotel(models.Model):

    # Hotel Basic Information
    HOTEL_TYPE_CHOICES = [
        ("budget", "Budget"),
        ("business", "Business"),
        ("luxury", "Luxury"),
        ("resort", "Resort"),
        ("boutique", "Boutique"),
        ("hostel", "Hostel"),
        ("other", "Other"),
    ]

    PROPERTY_STATUS_CHOICES = [
        ("active", "Active"),
        ("inactive", "Inactive"),
        ("under_maintenance", "Under Maintenance"),
        ("closed", "Closed"),
    ]

    # Hotel Details
    hotel_name = models.CharField(max_length=200)
    hotel_registration_code = models.CharField(max_length=100, unique=True)
    hotel_type = models.CharField( max_length=50, choices=HOTEL_TYPE_CHOICES)
    star_rating = models.PositiveSmallIntegerField( null=True, blank=True)

    # Contact Information
    official_email = models.EmailField()
    primary_phone_number = models.CharField(max_length=20)
    alternate_phone_number = models.CharField( max_length=20, blank=True, null=True)
    official_website = models.URLField( blank=True, null=True )

    # Location & Address
    address_line_1 = models.CharField(max_length=255)
    address_line_2 = models.CharField( max_length=255, blank=True, null=True )
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    pin_code = models.CharField(max_length=20)

    # Management & Staff
    general_manager_name = models.CharField(max_length=150)
    manager_email = models.EmailField( blank=True, null=True )
    manager_phone = models.CharField( max_length=20, blank=True, null=True)
    front_desk_number = models.CharField( max_length=20, blank=True, null=True)

    # Hotel Configuration & PMS Settings
    total_rooms = models.PositiveIntegerField()
    total_floors = models.PositiveIntegerField()

    standard_check_in_time = models.TimeField()
    standard_check_out_time = models.TimeField()

    default_currency = models.CharField( max_length=10, default="INR" )

    gst_tax_registration_number = models.CharField( max_length=100, blank=True, null=True )

    applicable_tax = models.DecimalField( max_digits=5, decimal_places=2, default=0.00
    )

    property_status = models.CharField( max_length=30, choices=PROPERTY_STATUS_CHOICES, default="active"
    )

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Credentials & Access
    admin_username = models.CharField(max_length=150, blank=True, null=True)
    admin_password = models.CharField(max_length=128, blank=True, null=True)

    def save(self, *args, **kwargs):
        if not self.admin_username:
            import random
            prefix = self.hotel_registration_code.lower().replace('-', '_') if self.hotel_registration_code else "hotel"
            rand_num = random.randint(100, 999)
            self.admin_username = f"admin_{prefix}_{rand_num}"

        if not self.admin_password:
            import random, string
            chars = string.ascii_letters + string.digits + "!@#$"
            self.admin_password = "".join(random.choice(chars) for _ in range(10))

        super().save(*args, **kwargs)

    def __str__(self):
        return self.hotel_name



class RoomCategory(models.Model):
    hotel = models.ForeignKey(
        "Hotel",
        on_delete=models.CASCADE,
        related_name='room_categories'
    )

    category_name = models.CharField(max_length=100)
    category_code = models.CharField(max_length=50)
    base_nightly_rate = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )
    max_guest_capacity = models.PositiveIntegerField()
    total_rooms = models.PositiveIntegerField()

    category_description = models.TextField(
        blank=True,
        null=True
    )

    category_amenities = models.JSONField(
        default=list,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'room_categories'
        ordering = ['category_name']

    def __str__(self):
        return f"{self.category_name} - {self.hotel.hotel_name}"



class Room(models.Model):
    STATUS_CHOICES = [
        ('AVAILABLE', 'Available'),
        ('OCCUPIED', 'Occupied'),
        ('MAINTENANCE', 'Under Maintenance'),
        ('RESERVED', 'Reserved'),
        ('OUT_OF_SERVICE', 'Out of Service'),
    ]

    hotel = models.ForeignKey(
        'Hotel',
        on_delete=models.CASCADE,
        related_name='rooms'
    )
    room_category = models.ForeignKey(
        'RoomCategory',
        on_delete=models.CASCADE,
        related_name='rooms'
    )
    room_number = models.CharField(
        max_length=50, 
        help_text="Room Number or Name (e.g., 101, Suite A)"
    )
    floor = models.CharField(
        max_length=50, 
        help_text="Floor Location (e.g., 1st Floor, Floor 3)"
    )
    max_guest_capacity = models.PositiveIntegerField()
    nightly_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2
    )
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='AVAILABLE'
    )
    remarks = models.TextField(
        blank=True, 
        null=True, 
        help_text="Room Remarks & Special Notes"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'rooms'
        ordering = ['room_number']

    def __str__(self):
        return f"Room {self.room_number} - {self.hotel.hotel_name}"






class Reservation(models.Model):

    ID_PROOF_CHOICES = [
        ("AADHAR", "Aadhar"),
        ("PASSPORT", "Passport"),
        ("DRIVING_LICENSE", "Driving Licence"),
        ("VOTER_ID", "Voter ID"),
    ]

    PAYMENT_STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("PARTIAL", "Partially Paid"),
        ("PAID", "Paid"),
        ("CANCELLED", "Cancelled"),
    ]

    PAYMENT_METHOD_CHOICES = [
        ("CASH", "Cash"),
        ("CARD", "Card"),
        ("UPI", "UPI"),
        ("BANK_TRANSFER", "Bank Transfer"),
    ]

    full_name = models.CharField(max_length=150, default="", blank=True)
    mobile_number = models.CharField(max_length=15, default="", blank=True)
    email = models.EmailField(blank=True, null=True)

    identity_proof_type = models.CharField(
        max_length=30,
        choices=ID_PROOF_CHOICES,
        blank=True,
        null=True
    )
    identity_number = models.CharField(
        max_length=50,
        blank=True,
        null=True
    )
    address = models.TextField(blank=True, null=True)

    # Room Category Foreign Key
    room_category = models.ForeignKey(
        'RoomCategory',
        on_delete=models.CASCADE,
        related_name='reservations',
        null=True,
        blank=True
    )

    # Room Foreign Key
    room = models.ForeignKey(
        "Room",
        on_delete=models.CASCADE,
        related_name="reservations",
        null=True,
        blank=True
    )

    # Dates & Times
    check_in_date = models.DateField(null=True, blank=True)
    check_in_time = models.TimeField(null=True, blank=True)
    check_out_date = models.DateField(null=True, blank=True)
    check_out_time = models.TimeField(null=True, blank=True)

    nights_stay = models.PositiveIntegerField(default=1)
    price_per_night = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    # Billing
    room_subtotal = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )
    gst_tax_percent = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=12
    )
    gst_tax_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )
    discount_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )
    final_payable_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default="PENDING"
    )
    payment_method = models.CharField(
        max_length=30,
        choices=PAYMENT_METHOD_CHOICES,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.full_name} - Room {self.room.room_number if self.room else ''}"


class StaffRole(models.Model):
    CATEGORY_GROUP_CHOICES = [
        ("administration", "Executive & Administration"),
        ("management", "Hotel Management"),
        ("reception", "Front Desk & Reception"),
        ("housekeeping", "Housekeeping & Maintenance"),
        ("finance", "Finance & Billing"),
    ]

    hotel = models.ForeignKey(
        "Hotel",
        on_delete=models.CASCADE,
        related_name="staff_roles",
        null=True,
        blank=True
    )
    role_name = models.CharField(max_length=100)
    role_code = models.CharField(max_length=50)
    category_group = models.CharField(
        max_length=50,
        choices=CATEGORY_GROUP_CHOICES,
        default="housekeeping"
    )
    description = models.TextField(blank=True, null=True)
    assigned_room_categories = models.ManyToManyField(
        "RoomCategory",
        blank=True,
        related_name="roles"
    )
    permissions = models.JSONField(default=list, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "staff_roles"
        ordering = ["role_name"]

    def __str__(self):
        return f"{self.role_name} ({self.role_code})"


class Staff(models.Model):
    STATUS_CHOICES = [
        ("Active", "Active"),
        ("Inactive", "Inactive"),
        ("On Leave", "On Leave"),
    ]

    SHIFT_CHOICES = [
        ("Morning", "Morning Shift (7 AM - 3 PM)"),
        ("Evening", "Evening Shift (3 PM - 11 PM)"),
        ("Night", "Night Shift (11 PM - 7 AM)"),
    ]

    staff_code = models.CharField(max_length=50, unique=True)
    hotel = models.ForeignKey(
        "Hotel",
        on_delete=models.CASCADE,
        related_name="staff_members"
    )
    role = models.ForeignKey(
        StaffRole,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="staff_members"
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone_number = models.CharField(max_length=20)
    assigned_categories_text = models.CharField(max_length=255, blank=True, null=True)
    shift = models.CharField(max_length=50, choices=SHIFT_CHOICES, default="Morning")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Active")
    duty_notes = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "staff_members"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} ({self.staff_code}) - {self.role.role_name if self.role else 'No Role'}"


class Expense(models.Model):
    CATEGORY_CHOICES = [
        ("Electricity", "Electricity"),
        ("Maintenance", "Maintenance & Repairs"),
        ("Utilities", "Utilities & Bills"),
        ("Housekeeping", "Housekeeping Supplies"),
        ("Food & Beverage", "Food & Beverage"),
        ("Salaries", "Staff Salaries"),
        ("Marketing", "Marketing & Advertising"),
        ("Other", "Miscellaneous / Other"),
    ]

    PAYMENT_METHOD_CHOICES = [
        ("Bank", "Bank Transfer"),
        ("Cash", "Petty Cash"),
        ("Card", "Corporate Card"),
        ("UPI", "UPI"),
        ("Cheque", "Cheque"),
    ]

    STATUS_CHOICES = [
        ("Paid", "Paid"),
        ("Pending", "Pending"),
        ("Unpaid", "Unpaid"),
    ]

    hotel = models.ForeignKey(
        Hotel,
        on_delete=models.CASCADE,
        related_name="expenses",
        null=True,
        blank=True
    )
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default="Electricity")
    title = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    date = models.DateField(null=True, blank=True)
    payment_method = models.CharField(max_length=50, choices=PAYMENT_METHOD_CHOICES, default="Bank")
    paid_by = models.CharField(max_length=100, blank=True, null=True, default="Manager")
    bill_invoice_no = models.CharField(max_length=100, blank=True, null=True)
    receipt_file = models.FileField(upload_to="receipts/", blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Paid")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "expenses"
        ordering = ["-date", "-created_at"]

    def __str__(self):
        return f"{self.title} - ₹{self.amount} ({self.category})"
