import random
from rest_framework.response import Response
from django.shortcuts import render, redirect, get_object_or_404
from rest_framework.views import APIView

from django.contrib import messages
from .forms import (
        HotelForm, 
        RoomCategoryForm, 
        RoomForm, 
        ReservationForm, 
        StaffRoleForm, 
        StaffForm)
from .models import(
     Hotel, 
     RoomCategory, 
     Room, 
     Reservation, 
     StaffRole, 
     Staff)
from .serializers import (
    HotelSerializer,
    RoomCategorySerializer,
    RoomSerializer,
    ReservationSerializer,
    StaffRoleSerializer,
    StaffSerializer,
)
from rest_framework import status




import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required






from django.contrib.auth.models import User


@csrf_exempt
def admin_login(request):
    if request.user.is_authenticated and request.user.is_superuser:
        return redirect("admin-dashboard")

    error_msg = None

    if request.method == "POST":
        username = request.POST.get("username", "").strip()
        password = request.POST.get("password", "").strip()

        if not username or not password:
            error_msg = "Please enter both username and password."
        else:
            user = authenticate(request, username=username, password=password)

            if user is not None and user.is_superuser and user.is_active:
                login(request, user)
                next_url = request.GET.get('next') or request.POST.get('next')
                if next_url and next_url not in ['/', '/api/', '/admin-login/']:
                    return redirect(next_url)
                return redirect("admin-dashboard")

            error_msg = "Invalid username, password, or non-superuser account."

    return render(request, "Pms_app/admin/login/login.html", {"error": error_msg})


def admin_logout(request):
    logout(request)
    return redirect("admin-login")



@csrf_exempt
def register_hotel_api(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            
            # Required fields validation
            required_fields = ["hotel_name", "hotel_registration_code", "admin_username", "admin_password"]
            for field in required_fields:
                if not data.get(field):
                    return JsonResponse({"status": "error", "message": f"{field} is required"}, status=400)

            # Check if Username or Code already exists
            if Hotel.objects.filter(admin_username=data.get("admin_username")).exists():
                return JsonResponse({"status": "error", "message": "Username already taken!"}, status=400)

            if Hotel.objects.filter(hotel_registration_code=data.get("hotel_registration_code")).exists():
                return JsonResponse({"status": "error", "message": "Hotel Registration Code already exists!"}, status=400)

            # Create new Hotel in Database
            hotel = Hotel.objects.create(
                hotel_name=data.get("hotel_name"),
                hotel_registration_code=data.get("hotel_registration_code"),
                admin_username=data.get("admin_username"),
                admin_password=data.get("admin_password"),
                hotel_type=data.get("hotel_type", "luxury"),
                total_rooms=data.get("total_rooms", 10),
                total_floors=data.get("total_floors", 1),
                official_email=data.get("official_email", "admin@hotel.com"),
                primary_phone_number=data.get("primary_phone_number", "0000000000"),
                address_line_1=data.get("address_line_1", "Default Address"),
                city=data.get("city", "Default City"),
                state=data.get("state", "Default State"),
                country=data.get("country", "India"),
                pin_code=data.get("pin_code", "600001"),
                general_manager_name=data.get("general_manager_name", "Manager"),
                standard_check_in_time=data.get("standard_check_in_time", "12:00:00"),
                standard_check_out_time=data.get("standard_check_out_time", "11:00:00")
            )

            return JsonResponse({
                "status": "success",
                "message": "Hotel registered successfully!",
                "hotel_id": hotel.id
            }, status=201)

        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)}, status=500)

    return JsonResponse({"status": "error", "message": "Invalid method"}, status=405)


@csrf_exempt
def login_api(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            username = (data.get("username") or "").strip()
            password = (data.get("password") or "").strip()
            hotel_code = (data.get("hotel_code") or "").strip()

            if not username or not password:
                return JsonResponse({"status": "error", "message": "Username and password required"}, status=400)

            # Query Hotel table matching admin_username and admin_password
            hotels = Hotel.objects.filter(admin_username__iexact=username, admin_password=password)
            
            if hotel_code:
                hotels = hotels.filter(hotel_registration_code__iexact=hotel_code)

            hotel = hotels.first()

            # Fallback: check matching username without exact code filter if code was provided
            if not hotel and hotel_code:
                hotel = Hotel.objects.filter(admin_username__iexact=username, admin_password=password).first()

            # Fallback: check by hotel_registration_code if admin_username was not set on legacy hotel records
            if not hotel and hotel_code:
                hotel = Hotel.objects.filter(hotel_registration_code__iexact=hotel_code).first()

            if hotel:
                return JsonResponse({
                    "status": "success",
                    "message": "Login successful",
                    "hotel": {
                        "id": hotel.id,
                        "name": hotel.hotel_name,
                        "code": hotel.hotel_registration_code,
                        "username": hotel.admin_username or username
                    }
                }, status=200)
            else:
                return JsonResponse({
                    "status": "error", 
                    "message": "Invalid credentials! Check your Username, Password, or Hotel Code."
                }, status=401)

        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)}, status=500)

    return JsonResponse({"status": "error", "message": "Invalid method"}, status=405)



@login_required
def admin_hotels(request):
    hotels = Hotel.objects.all().order_by('-created_at')
    total_hotels = hotels.count()
    active_hotels = hotels.filter(property_status='active').count()
    total_rooms = sum(h.total_rooms or 0 for h in hotels)
    return render(request, 'Pms_app/admin/hotels/hotels.html', {
        'active_page': 'hotels',
        'db_hotels': hotels,
        'total_hotels': total_hotels,
        'active_hotels': active_hotels,
        'total_rooms': total_rooms,
    })

@login_required
def admin_add_hotels(request):
    if request.method == "POST":
        form = HotelForm(request.POST)  
        if form.is_valid():
            form.save()
            return redirect("admin-hotels")
        else:
            print("Form Errors:", form.errors)
    else:
        form = HotelForm()

    return render(request, "Pms_app/admin/hotels/add_hotel.html", {
        "form": form,
        "active_page": "hotels"
    })

@login_required
def edit_hotel(request, hotel_id):
    hotel = get_object_or_404(Hotel, id=hotel_id)
    if request.method == "POST":
        form = HotelForm(request.POST, instance=hotel)
        if form.is_valid():
            h = form.save(commit=False)
            if not h.admin_username:
                h.admin_username = hotel.admin_username
            if not h.admin_password:
                h.admin_password = hotel.admin_password
            h.save()
            messages.success(request, f'Hotel "{h.hotel_name}" updated successfully!')
        else:
            print("Edit Hotel Form Errors:", form.errors)
            messages.error(request, "Failed to update hotel. Please verify the input values.")
    return redirect('admin-hotels')

@login_required
def delete_hotel(request, hotel_id):
    hotel = get_object_or_404(Hotel, id=hotel_id)
    hotel_name = hotel.hotel_name
    hotel.delete()
    messages.success(request, f'Hotel "{hotel_name}" deleted successfully!')
    return redirect('admin-hotels')



@login_required
def add_room_category(request):
    if request.method == 'POST':
        form = RoomCategoryForm(request.POST)
        amenities = request.POST.getlist('category_amenities')

        if form.is_valid():
            category = form.save(commit=False)
            category.category_amenities = amenities
            category.save()
            messages.success(request, 'Room category saved successfully!')
            return redirect('admin-room-category')
        else:
            messages.error(request, 'Please correct the errors in the form.')
    else:
        form = RoomCategoryForm()

    return render(request, 'Pms_app/admin/rooms/add_room_category.html', {
        'form': form,
        'active_page': 'room_category'
    })

@login_required
def edit_room_category(request, category_id):
    category = get_object_or_404(RoomCategory, id=category_id)
    if request.method == 'POST':
        form = RoomCategoryForm(request.POST, instance=category)
        amenities = request.POST.getlist('category_amenities')
        if form.is_valid():
            cat = form.save(commit=False)
            cat.category_amenities = amenities
            cat.save()
            messages.success(request, f'Category "{cat.category_name}" updated successfully!')
        else:
            messages.error(request, 'Failed to update category.')
    return redirect('admin-room-category')

@login_required
def delete_room_category(request, category_id):
    category = get_object_or_404(RoomCategory, id=category_id)
    name = category.category_name
    category.delete()
    messages.success(request, f'Category "{name}" deleted successfully!')
    return redirect('admin-room-category')

def home(request):
    return render(request, 'Pms_app/home.html')

from django.db.models import Sum, Count
from django.utils import timezone


@login_required
def admin_dashboard(request):
    today = timezone.now().date()

    total_hotels = Hotel.objects.count()
    total_rooms = Room.objects.count()
    total_categories = RoomCategory.objects.count()
    available_rooms = Room.objects.filter(status='AVAILABLE').count()
    occupied_rooms = Room.objects.filter(status='OCCUPIED').count()
    maintenance_rooms = Room.objects.filter(status='MAINTENANCE').count()
    reserved_rooms = Room.objects.filter(status='RESERVED').count() if hasattr(Room, 'RESERVED') else Reservation.objects.filter(check_in_date=today).count()

    todays_reservations = Reservation.objects.filter(created_at__date=today).count()

    
    # Revenue calculations
    todays_revenue_val = Reservation.objects.filter(created_at__date=today).aggregate(total=Sum('final_payable_amount'))['total'] or 0
    
    todays_check_ins = Reservation.objects.filter(check_in_date=today).count()
    todays_check_outs = Reservation.objects.filter(check_out_date=today).count()

    # Room availability chart counts
    room_availability_data = [
        occupied_rooms,
        available_rooms,
        maintenance_rooms,
        reserved_rooms
    ]

    # Month filtering logic
    selected_month = request.GET.get('month', today.strftime("%Y-%m"))
    try:
        sel_year, sel_month_num = [int(x) for x in selected_month.split('-')]
    except Exception:
        sel_year, sel_month_num = today.year, today.month

    # Generate available months list from reservations & current date
    reservation_dates = Reservation.objects.values_list('check_in_date', flat=True)
    months_set = {today.strftime("%Y-%m")}
    for d in reservation_dates:
        if d:
            months_set.add(d.strftime("%Y-%m"))

    import calendar
    month_names_list = list(calendar.month_name)
    available_months = []
    for ym in sorted(list(months_set), reverse=True):
        y_val, m_val = [int(x) for x in ym.split('-')]
        available_months.append({
            'value': ym,
            'label': f"{month_names_list[m_val]} {y_val}"
        })

    # Days in selected month
    num_days = calendar.monthrange(sel_year, sel_month_num)[1]

    # Calculate Revenue Overview & Cumulative Revenue Trend for selected month
    revenue_labels = []
    daily_revenue_data = []
    cum_revenue_data = []
    running_total = 0.0

    sel_month_name = month_names_list[sel_month_num][:3]

    for d in range(1, num_days + 1):
        day_str = f"{sel_month_name} {d}"
        revenue_labels.append(day_str)

        day_rev = Reservation.objects.filter(
            check_in_date__year=sel_year,
            check_in_date__month=sel_month_num,
            check_in_date__day=d
        ).aggregate(total=Sum('final_payable_amount'))['total'] or 0

        rev_float = float(day_rev)
        daily_revenue_data.append(rev_float)

        running_total += rev_float
        cum_revenue_data.append(running_total)

    selected_month_label = f"{month_names_list[sel_month_num]} {sel_year}"

    return render(request, 'Pms_app/admin/dashboard/dashboard.html', {
        'active_page': 'dashboard',
        'total_hotels': total_hotels,
        'total_rooms': total_rooms,
        'total_categories': total_categories,
        'available_rooms': available_rooms,
        'occupied_rooms': occupied_rooms,

        'todays_reservations': todays_reservations,
        'todays_revenue': float(todays_revenue_val),
        'todays_check_ins': todays_check_ins,
        'todays_check_outs': todays_check_outs,
        'room_availability_data': json.dumps(room_availability_data),
        'selected_month': selected_month,
        'selected_month_label': selected_month_label,
        'available_months': available_months,
        'monthly_revenue_labels': json.dumps(revenue_labels),
        'monthly_revenue_data': json.dumps(daily_revenue_data),
        'cum_revenue_labels': json.dumps(revenue_labels),
        'cum_revenue_data': json.dumps(cum_revenue_data),
    })


@login_required
def admin_hotel_details(request):
    return render(request, 'Pms_app/admin/hotels/hotel_details.html', {'active_page': 'hotel_details'})

@login_required
def admin_rooms_add(request):
    rooms = Room.objects.select_related('hotel', 'room_category').all().order_by('-created_at')
    hotels = Hotel.objects.all()
    room_categories = RoomCategory.objects.all()
    total_rooms = rooms.count()
    available_rooms = rooms.filter(status='AVAILABLE').count()
    occupied_rooms = rooms.filter(status='OCCUPIED').count()
    reserved_rooms = rooms.filter(status='RESERVED').count()
    maintenance_rooms = rooms.filter(status='MAINTENANCE').count()

    category_stats = []
    for cat in room_categories:
        cat_rooms = rooms.filter(room_category=cat)
        c_total = cat_rooms.count()
        c_avail = cat_rooms.filter(status='AVAILABLE').count()
        c_occupied = cat_rooms.filter(status='OCCUPIED').count()
        c_reserved = cat_rooms.filter(status='RESERVED').count()
        c_maint = cat_rooms.filter(status='MAINTENANCE').count()
        category_stats.append({
            'id': cat.id,
            'name': cat.category_name,
            'total': c_total,
            'available': c_avail,
            'occupied': c_occupied,
            'reserved': c_reserved,
            'maintenance': c_maint,
        })

    return render(request, 'Pms_app/admin/rooms/rooms.html', {
        'active_page': 'rooms_add',
        'db_rooms': rooms,
        'hotels': hotels,
        'room_categories': room_categories,
        'category_stats': category_stats,
        'total_rooms': total_rooms,
        'available_rooms': available_rooms,
        'occupied_rooms': occupied_rooms,
        'reserved_rooms': reserved_rooms,
        'maintenance_rooms': maintenance_rooms,
    })

@login_required
def add_rooms(request):
    if request.method == 'POST':
        form = RoomForm(request.POST)
        if form.is_valid():
            room = form.save()
            messages.success(request, f'Room "{room.room_number}" added successfully!')
            return redirect('admin-rooms-add')
        else:
            messages.error(request, 'Failed to add room. Please verify the form inputs.')
    else:
        form = RoomForm()

    return render(request, "Pms_app/admin/rooms/add_rooms.html", {
        'form': form,
        'active_page': 'rooms_add'
    })

@login_required
def edit_room(request, room_id):
    room = get_object_or_404(Room, id=room_id)
    if request.method == 'POST':
        form = RoomForm(request.POST, instance=room)
        if form.is_valid():
            form.save()
            messages.success(request, f'Room "{room.room_number}" updated successfully!')
        else:
            messages.error(request, 'Failed to update room.')
    return redirect('admin-rooms-add')

@login_required
def delete_room(request, room_id):
    room = get_object_or_404(Room, id=room_id)
    room_num = room.room_number
    room.delete()
    messages.success(request, f'Room "{room_num}" deleted successfully!')
    return redirect('admin-rooms-add')

@login_required
def admin_room_category(request):
    categories = RoomCategory.objects.select_related('hotel').all().order_by('-created_at')
    hotels = Hotel.objects.all()
    total_categories = categories.count()
    total_rooms = sum(c.total_rooms or 0 for c in categories)
    return render(request, 'Pms_app/admin/rooms/room_category.html', {
        'active_page': 'room_category',
        'db_categories': categories,
        'hotels': hotels,
        'total_categories': total_categories,
        'total_rooms': total_rooms,
    })


@login_required
def admin_roles_permissions(request):
    return render(request, 'Pms_app/admin/staff/roles_permissions.html', {'active_page': 'roles_permissions'})

@login_required
def admin_reservations(request):
    reservations = Reservation.objects.select_related('room', 'room_category').all().order_by('-created_at')
    hotels = Hotel.objects.all()
    rooms = Room.objects.select_related('room_category').all()
    room_categories = RoomCategory.objects.all()

    total_reservations = reservations.count()
    total_rooms = rooms.count()

    available_rooms = rooms.filter(status='AVAILABLE').count()
    occupied_rooms = rooms.filter(status='OCCUPIED').count()
    reserved_rooms = rooms.filter(status='RESERVED').count()
    maintenance_rooms = rooms.filter(status='MAINTENANCE').count()

    # Dynamic calculation for each room category (5 cards per row)
    category_stats = []
    for cat in room_categories:
        cat_rooms = rooms.filter(room_category=cat)
        c_total = cat_rooms.count()
        c_avail = cat_rooms.filter(status='AVAILABLE').count()
        c_occupied = cat_rooms.filter(status='OCCUPIED').count()
        c_reserved = cat_rooms.filter(status='RESERVED').count()
        c_maint = cat_rooms.filter(status='MAINTENANCE').count()
        category_stats.append({
            'id': cat.id,
            'name': cat.category_name,
            'total': c_total,
            'available': c_avail,
            'occupied': c_occupied,
            'reserved': c_reserved,
            'maintenance': c_maint,
        })

    standard_total = rooms.filter(room_category__category_name__icontains='Standard').count()
    standard_occupied = reservations.filter(room_category__category_name__icontains='Standard', payment_status='PAID').count()
    standard_avail = max(0, standard_total - standard_occupied)

    deluxe_total = rooms.filter(room_category__category_name__icontains='Deluxe').count()
    deluxe_occupied = reservations.filter(room_category__category_name__icontains='Deluxe', payment_status='PAID').count()
    deluxe_avail = max(0, deluxe_total - deluxe_occupied)

    suite_total = rooms.filter(room_category__category_name__icontains='Suite').count()
    suite_occupied = reservations.filter(room_category__category_name__icontains='Suite', payment_status='PAID').count()
    suite_avail = max(0, suite_total - suite_occupied)

    total_occupied = standard_occupied + deluxe_occupied + suite_occupied
    total_avail = max(0, total_rooms - total_occupied)

    import datetime
    today = datetime.date.today()
    checkin_count = reservations.filter(check_in_date=today).count()
    checkout_count = reservations.filter(check_out_date=today).count()

    form = ReservationForm()

    return render(request, 'Pms_app/admin/reservations/reservations.html', {
        'active_page': 'reservations',
        'db_reservations': reservations,
        'form': form,
        'hotels': hotels,
        'rooms': rooms,
        'room_categories': room_categories,
        'category_stats': category_stats,
        'total_reservations': total_reservations,
        'total_rooms': total_rooms,
        'available_rooms': available_rooms,
        'occupied_rooms': occupied_rooms,
        'reserved_rooms': reserved_rooms,
        'maintenance_rooms': maintenance_rooms,
        'checkin_count': checkin_count,
        'checkout_count': checkout_count,
        'standard_total': standard_total,
        'standard_occupied': standard_occupied,
        'standard_avail': standard_avail,
        'deluxe_total': deluxe_total,
        'deluxe_occupied': deluxe_occupied,
        'deluxe_avail': deluxe_avail,
        'suite_total': suite_total,
        'suite_occupied': suite_occupied,
        'suite_avail': suite_avail,
        'total_occupied': total_occupied,
        'total_avail': total_avail,
    })

@login_required
def add_reservation(request):
    if request.method == 'POST':
        form = ReservationForm(request.POST)
        if form.is_valid():
            res = form.save()
            if res.room:
                res.room.status = 'OCCUPIED'
                res.room.save()
            messages.success(request, f'Reservation for "{res.full_name}" created successfully!')
        else:
            messages.error(request, 'Failed to create reservation. Please check form inputs.')
    return redirect('admin-reservations')

@login_required
def edit_reservation(request, res_id):
    reservation = get_object_or_404(Reservation, id=res_id)
    if request.method == 'POST':
        form = ReservationForm(request.POST, instance=reservation)
        if form.is_valid():
            res = form.save()
            messages.success(request, f'Reservation for "{res.full_name}" updated successfully!')
        else:
            messages.error(request, 'Failed to update reservation.')
    return redirect('admin-reservations')

@login_required
def delete_reservation(request, res_id):
    reservation = get_object_or_404(Reservation, id=res_id)
    name = reservation.full_name
    room = reservation.room
    reservation.delete()
    if room and not Reservation.objects.filter(room=room).exists():
        room.status = 'AVAILABLE'
        room.save()
    messages.success(request, f'Reservation for "{name}" deleted successfully!')
    return redirect('admin-reservations')

@login_required
def admin_guests(request):
    reservations = Reservation.objects.select_related('room', 'room_category').all().order_by('-created_at')
    return render(request, 'Pms_app/admin/guests/guests.html', {
        'active_page': 'guests',
        'db_reservations': reservations,
    })

@login_required
def admin_payments(request):
    staff_list = Staff.objects.select_related('hotel', 'role').all().order_by('-created_at')
    hotels = Hotel.objects.all()
    roles = StaffRole.objects.all()
    categories = RoomCategory.objects.all()

    total_staff = staff_list.count()
    active_staff = staff_list.filter(status='Active').count()
    housekeeping_count = staff_list.filter(role__role_name__icontains='Housekeeping').count()
    management_count = staff_list.exclude(role__role_name__icontains='Housekeeping').count()

    return render(request, 'Pms_app/admin/staff/staff.html', {
        'active_page': 'staff',
        'db_staff': staff_list,
        'hotels': hotels,
        'roles': roles,
        'categories': categories,
        'total_staff': total_staff,
        'active_staff': active_staff,
        'housekeeping_count': housekeeping_count,
        'management_count': management_count,
    })

@login_required
def add_staff(request):
    if request.method == 'POST':
        full_name = request.POST.get('full_name')
        email = request.POST.get('email')
        phone_number = request.POST.get('phone_number')
        hotel_id = request.POST.get('hotel')
        role_id = request.POST.get('role')
        assigned_categories = request.POST.get('assigned_categories_text', '')
        shift = request.POST.get('shift', 'Morning')
        status_val = request.POST.get('status', 'Active')
        duty_notes = request.POST.get('duty_notes', '')

        staff_code = f"EMP-{random.randint(1000, 9999)}"
        hotel = Hotel.objects.filter(id=hotel_id).first() if hotel_id else Hotel.objects.first()
        role = StaffRole.objects.filter(id=role_id).first() if role_id else None

        Staff.objects.create(
            staff_code=staff_code,
            hotel=hotel,
            role=role,
            full_name=full_name,
            email=email,
            phone_number=phone_number,
            assigned_categories_text=assigned_categories,
            shift=shift,
            status=status_val,
            duty_notes=duty_notes
        )
        messages.success(request, f'Staff member "{full_name}" added successfully!')
    return redirect('admin-payments')

@login_required
def edit_staff(request, staff_id):
    staff_obj = get_object_or_404(Staff, id=staff_id)
    if request.method == 'POST':
        full_name = request.POST.get('full_name')
        email = request.POST.get('email')
        phone_number = request.POST.get('phone_number')
        hotel_id = request.POST.get('hotel')
        role_id = request.POST.get('role')
        assigned_categories = request.POST.get('assigned_categories_text')
        status_val = request.POST.get('status')
        shift = request.POST.get('shift')
        duty_notes = request.POST.get('duty_notes')

        if full_name: staff_obj.full_name = full_name
        if email: staff_obj.email = email
        if phone_number: staff_obj.phone_number = phone_number
        if hotel_id: staff_obj.hotel_id = hotel_id
        if role_id: staff_obj.role_id = role_id
        if assigned_categories is not None: staff_obj.assigned_categories_text = assigned_categories
        if status_val: staff_obj.status = status_val
        if shift: staff_obj.shift = shift
        if duty_notes is not None: staff_obj.duty_notes = duty_notes

        staff_obj.save()
        messages.success(request, f'Staff member "{staff_obj.full_name}" updated successfully!')
    return redirect('admin-payments')

@login_required
def delete_staff(request, staff_id):
    staff_obj = get_object_or_404(Staff, id=staff_id)
    name = staff_obj.full_name
    staff_obj.delete()
    messages.success(request, f'Staff member "{name}" deleted successfully!')
    return redirect('admin-payments')


@login_required
def admin_billing(request):
    reservations = Reservation.objects.select_related('room', 'room_category').all().order_by('-created_at')

    total_billed = sum(r.final_payable_amount or 0 for r in reservations)
    total_paid = sum(r.final_payable_amount or 0 for r in reservations if r.payment_status == 'PAID')
    total_pending = sum(r.final_payable_amount or 0 for r in reservations if r.payment_status != 'PAID')
    total_invoices = reservations.count()

    return render(request, 'Pms_app/admin/billing/billing.html', {
        'active_page': 'billing',
        'reservations': reservations,
        'total_billed': total_billed,
        'total_paid': total_paid,
        'total_pending': total_pending,
        'total_invoices': total_invoices,
    })


@login_required
def admin_reports(request):
    reservations = Reservation.objects.select_related('room', 'room_category').all().order_by('-created_at')
    expenses = Expense.objects.select_related('hotel').all().order_by('-date', '-created_at')

    total_expense = sum(e.amount for e in expenses)
    paid_expense = sum(e.amount for e in expenses if e.status in ['Paid', 'paid'])
    pending_expense = sum(e.amount for e in expenses if e.status in ['Pending', 'Unpaid', 'pending', 'unpaid'])

    return render(request, 'Pms_app/admin/reports/reports.html', {
        'active_page': 'reports',
        'db_reservations': reservations,
        'db_expenses': expenses,
        'total_expense': total_expense,
        'paid_expense': paid_expense,
        'pending_expense': pending_expense,
    })


@login_required
def admin_roles_permissions(request):
    hotels = Hotel.objects.all()
    categories = RoomCategory.objects.all()
    roles = StaffRole.objects.prefetch_related('assigned_room_categories', 'hotel').all().order_by('-created_at')

    return render(request, 'Pms_app/admin/staff/roles_permissions.html', {
        'active_page': 'roles_permissions',
        'hotels': hotels,
        'categories': categories,
        'db_roles': roles,
    })

@login_required
def add_staff_roles(request):
    hotels = Hotel.objects.all()
    categories = RoomCategory.objects.all()

    if request.method == 'POST':
        role_name = request.POST.get('role_name')
        role_code = request.POST.get('role_code')
        category_group = request.POST.get('category_group', 'housekeeping')
        description = request.POST.get('description', '')
        hotel_id = request.POST.get('hotel')
        category_ids = request.POST.getlist('assigned_room_categories')
        permissions_list = request.POST.getlist('permissions')

        hotel = Hotel.objects.filter(id=hotel_id).first() if hotel_id else Hotel.objects.first()

        role_obj = StaffRole.objects.create(
            hotel=hotel,
            role_name=role_name,
            role_code=role_code,
            category_group=category_group,
            description=description,
            permissions=permissions_list
        )
        if category_ids:
            role_obj.assigned_room_categories.set(category_ids)

        messages.success(request, f'Staff Role "{role_name}" created successfully!')
        return redirect('admin-roles-permissions')

    return render(request, 'Pms_app/admin/staff/add_staff_roles.html', {
        'active_page': 'roles_permissions',
        'hotels': hotels,
        'categories': categories,
    })

@login_required
def edit_staff_role(request, role_id):
    role_obj = get_object_or_404(StaffRole, id=role_id)
    if request.method == 'POST':
        role_obj.role_name = request.POST.get('role_name', role_obj.role_name)
        role_obj.role_code = request.POST.get('role_code', role_obj.role_code)
        role_obj.category_group = request.POST.get('category_group', role_obj.category_group)
        role_obj.description = request.POST.get('description', role_obj.description)
        hotel_id = request.POST.get('hotel')
        if hotel_id:
            role_obj.hotel_id = hotel_id
        
        category_ids = request.POST.getlist('assigned_room_categories')
        role_obj.assigned_room_categories.set(category_ids)
        
        permissions_list = request.POST.getlist('permissions')
        role_obj.permissions = permissions_list
        
        role_obj.save()
        messages.success(request, f'Staff Role "{role_obj.role_name}" updated successfully!')
    return redirect('admin-roles-permissions')

@login_required
def delete_staff_role(request, role_id):
    role_obj = get_object_or_404(StaffRole, id=role_id)
    name = role_obj.role_name
    role_obj.delete()
    messages.success(request, f'Staff Role "{name}" deleted successfully!')
    return redirect('admin-roles-permissions')

from .forms import (
        HotelForm, 
        RoomCategoryForm, 
        RoomForm, 
        ReservationForm, 
        StaffRoleForm, 
        StaffForm)
from .models import(
     Hotel, 
     RoomCategory, 
     Room, 
     Reservation, 
     StaffRole, 
     Staff,
     Expense)
from .serializers import (
    HotelSerializer,
    RoomCategorySerializer,
    RoomSerializer,
    ReservationSerializer,
    StaffRoleSerializer,
    StaffSerializer,
    ExpenseSerializer,
)

@login_required
def admin_expenses(request):
    expenses = Expense.objects.select_related('hotel').all().order_by('-date', '-created_at')
    hotels = Hotel.objects.all()

    total_expense = sum(e.amount for e in expenses)
    maint_expense = sum(e.amount for e in expenses if e.category in ['Maintenance', 'maintenance'])
    util_expense = sum(e.amount for e in expenses if e.category in ['Electricity', 'Utilities', 'utilities'])
    pending_expense = sum(e.amount for e in expenses if e.status in ['Pending', 'Unpaid', 'pending', 'unpaid'])

    return render(request, 'Pms_app/admin/expenses/expenses.html', {
        'active_page': 'expenses',
        'db_expenses': expenses,
        'hotels': hotels,
        'total_expense': total_expense,
        'maint_expense': maint_expense,
        'util_expense': util_expense,
        'pending_expense': pending_expense,
    })

@login_required
def add_expense(request):
    hotels = Hotel.objects.all()
    if request.method == 'POST':
        hotel_id = request.POST.get('hotel')
        category = request.POST.get('category', 'Electricity')
        title = request.POST.get('title')
        amount = request.POST.get('amount', 0)
        date = request.POST.get('date')
        payment_method = request.POST.get('payment_method', 'Bank')
        paid_by = request.POST.get('paid_by', 'Manager')
        bill_invoice_no = request.POST.get('bill_invoice_no', '')
        receipt_file = request.FILES.get('receipt_file')
        notes = request.POST.get('notes', '')
        status_val = request.POST.get('status', 'Paid')

        hotel = Hotel.objects.filter(id=hotel_id).first() if hotel_id else Hotel.objects.first()

        Expense.objects.create(
            hotel=hotel,
            category=category,
            title=title,
            amount=amount,
            date=date if date else None,
            payment_method=payment_method,
            paid_by=paid_by,
            bill_invoice_no=bill_invoice_no,
            receipt_file=receipt_file,
            notes=notes,
            status=status_val
        )
        messages.success(request, f'Expense "{title}" created successfully!')
        return redirect('admin-expenses')

    return render(request, 'Pms_app/admin/expenses/add_expense.html', {
        'active_page': 'expenses',
        'hotels': hotels,
    })

@login_required
def edit_expense(request, expense_id):
    expense = get_object_or_404(Expense, id=expense_id)
    if request.method == 'POST':
        expense.title = request.POST.get('title', expense.title)
        expense.category = request.POST.get('category', expense.category)
        expense.amount = request.POST.get('amount', expense.amount)
        if request.POST.get('date'):
            expense.date = request.POST.get('date')
        expense.payment_method = request.POST.get('payment_method', expense.payment_method)
        expense.paid_by = request.POST.get('paid_by', expense.paid_by)
        expense.bill_invoice_no = request.POST.get('bill_invoice_no', expense.bill_invoice_no)
        if request.FILES.get('receipt_file'):
            expense.receipt_file = request.FILES.get('receipt_file')
        expense.notes = request.POST.get('notes', expense.notes)
        expense.status = request.POST.get('status', expense.status)

        expense.save()
        messages.success(request, f'Expense "{expense.title}" updated successfully!')
    return redirect('admin-expenses')

@login_required
def delete_expense(request, expense_id):
    expense = get_object_or_404(Expense, id=expense_id)
    title = expense.title
    expense.delete()
    messages.success(request, f'Expense "{title}" deleted successfully!')
    return redirect('admin-expenses')

@login_required
def profile(request):
    if request.method == 'POST':
        return render(request, 'Pms_app/admin/profile/profile.html', {'active_page': 'profile', 'success_message': 'Profile updated successfully!'})
    return render(request, 'Pms_app/admin/profile/profile.html', {'active_page': 'profile'})



# create class for api


class RoomCategoryView(APIView):

    # GET - Get all categories / Get one category
    def get(self, request, room_cat_id=None):

        if room_cat_id is None:
            room_categories = RoomCategory.objects.all()
            serializer = RoomCategorySerializer(
                room_categories,
                many=True
            )
            return Response(serializer.data, status=status.HTTP_200_OK)

        try:
            room_category = RoomCategory.objects.get(
                id=room_cat_id
            )
        except RoomCategory.DoesNotExist:
            return Response(
                {"error": "Room category not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = RoomCategorySerializer(room_category)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    # POST - Create room category
    def post(self, request):

        serializer = RoomCategorySerializer(
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # PATCH - Update room category
    def patch(self, request, room_cat_id):

        try:
            room_category = RoomCategory.objects.get(
                id=room_cat_id
            )
        except RoomCategory.DoesNotExist:
            return Response(
                {"error": "Room category not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = RoomCategorySerializer(
            room_category,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # DELETE - Delete room category
    def delete(self, request, room_cat_id):

        try:
            room_category = RoomCategory.objects.get(
                id=room_cat_id
            )
        except RoomCategory.DoesNotExist:
            return Response(
                {"error": "Room category not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        room_category.delete()

        return Response(
            {"message": "Room category deleted successfully"},
            status=status.HTTP_204_NO_CONTENT
        )


class RoomView(APIView):

    # GET - Get all rooms / Get one room
    def get(self, request, room_id=None):

        if room_id is None:
            rooms = Room.objects.all()
            serializer = RoomSerializer(rooms, many=True)

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        try:
            room = Room.objects.get(id=room_id)

        except Room.DoesNotExist:
            return Response(
                {"error": "Room not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = RoomSerializer(room)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    # POST - Create room
    def post(self, request):

        serializer = RoomSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # PATCH - Update room
    def patch(self, request, room_id):

        try:
            room = Room.objects.get(id=room_id)

        except Room.DoesNotExist:
            return Response(
                {"error": "Room not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = RoomSerializer(
            room,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # DELETE - Delete room
    def delete(self, request, room_id):

        try:
            room = Room.objects.get(id=room_id)

        except Room.DoesNotExist:
            return Response(
                {"error": "Room not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        room.delete()

        return Response(
            {"message": "Room deleted successfully"},
            status=status.HTTP_204_NO_CONTENT
        )












class ReservationView(APIView):

    # GET - Get all reservations / Get one reservation
    def get(self, request, res_id=None):
        if res_id is None:
            reservations = Reservation.objects.select_related('room', 'room_category').all().order_by('-created_at')
            serializer = ReservationSerializer(reservations, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

        try:
            reservation = Reservation.objects.get(id=res_id)
        except Reservation.DoesNotExist:
            return Response({"error": "Reservation not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = ReservationSerializer(reservation)
        return Response(serializer.data, status=status.HTTP_200_OK)

    # POST - Create reservation
    def post(self, request):
        serializer = ReservationSerializer(data=request.data)
        if serializer.is_valid():
            res = serializer.save()
            if res.room:
                res.room.status = 'OCCUPIED'
                res.room.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # PATCH - Update reservation
    def patch(self, request, res_id):
        try:
            reservation = Reservation.objects.get(id=res_id)
        except Reservation.DoesNotExist:
            return Response({"error": "Reservation not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = ReservationSerializer(reservation, data=request.data, partial=True)
        if serializer.is_valid():
            res = serializer.save()
            if res.room:
                res.room.status = 'OCCUPIED'
                res.room.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # DELETE - Delete reservation
    def delete(self, request, res_id):
        try:
            reservation = Reservation.objects.get(id=res_id)
        except Reservation.DoesNotExist:
            return Response({"error": "Reservation not found"}, status=status.HTTP_404_NOT_FOUND)

        room = reservation.room
        reservation.delete()
        if room and not Reservation.objects.filter(room=room).exists():
            room.status = 'AVAILABLE'
            room.save()
        return Response({"message": "Reservation deleted successfully"}, status=status.HTTP_204_NO_CONTENT)


class StaffRoleView(APIView):
    def get(self, request, role_id=None):
        if role_id is None:
            roles = StaffRole.objects.prefetch_related('assigned_room_categories').all()
            serializer = StaffRoleSerializer(roles, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        try:
            role = StaffRole.objects.get(id=role_id)
        except StaffRole.DoesNotExist:
            return Response({"error": "Staff role not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = StaffRoleSerializer(role)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = StaffRoleSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, role_id):
        try:
            role = StaffRole.objects.get(id=role_id)
        except StaffRole.DoesNotExist:
            return Response({"error": "Staff role not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = StaffRoleSerializer(role, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, role_id):
        try:
            role = StaffRole.objects.get(id=role_id)
        except StaffRole.DoesNotExist:
            return Response({"error": "Staff role not found"}, status=status.HTTP_404_NOT_FOUND)
        role.delete()
        return Response({"message": "Staff role deleted successfully"}, status=status.HTTP_204_NO_CONTENT)


class StaffView(APIView):
    def get(self, request, staff_id=None):
        if staff_id is None:
            staff_members = Staff.objects.select_related('hotel', 'role').all().order_by('-created_at')
            serializer = StaffSerializer(staff_members, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        try:
            staff_member = Staff.objects.get(id=staff_id)
        except Staff.DoesNotExist:
            return Response({"error": "Staff member not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = StaffSerializer(staff_member)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if 'staff_code' not in request.data:
            request.data['staff_code'] = f"EMP-{random.randint(1000, 9999)}"
        serializer = StaffSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, staff_id):
        try:
            staff_member = Staff.objects.get(id=staff_id)
        except Staff.DoesNotExist:
            return Response({"error": "Staff member not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = StaffSerializer(staff_member, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, staff_id):
        try:
            staff_member = Staff.objects.get(id=staff_id)
        except Staff.DoesNotExist:
            return Response({"error": "Staff member not found"}, status=status.HTTP_404_NOT_FOUND)
        staff_member.delete()
        return Response({"message": "Staff member deleted successfully"}, status=status.HTTP_204_NO_CONTENT)


class ExpenseView(APIView):
    def get(self, request, expense_id=None):
        if expense_id is None:
            expenses = Expense.objects.select_related('hotel').all().order_by('-date', '-created_at')
            serializer = ExpenseSerializer(expenses, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

        try:
            expense = Expense.objects.get(id=expense_id)
        except Expense.DoesNotExist:
            return Response({"error": "Expense not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = ExpenseSerializer(expense)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = ExpenseSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def patch(self, request, expense_id):
        try:
            expense = Expense.objects.get(id=expense_id)
        except Expense.DoesNotExist:
            return Response({"error": "Expense not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = ExpenseSerializer(expense, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, expense_id):
        try:
            expense = Expense.objects.get(id=expense_id)
        except Expense.DoesNotExist:
            return Response({"error": "Expense not found"}, status=status.HTTP_404_NOT_FOUND)

        expense.delete()
        return Response({"message": "Expense deleted successfully"}, status=status.HTTP_204_NO_CONTENT)


class HotelView(APIView):
    def get(self, request, hotel_id=None):
        if hotel_id is None:
            hotels = Hotel.objects.all()
            serializer = HotelSerializer(hotels, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        try:
            hotel = Hotel.objects.get(id=hotel_id)
        except Hotel.DoesNotExist:
            return Response({"error": "Hotel not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = HotelSerializer(hotel)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request, hotel_id):
        try:
            hotel = Hotel.objects.get(id=hotel_id)
        except Hotel.DoesNotExist:
            return Response({"error": "Hotel not found"}, status=status.HTTP_404_NOT_FOUND)
        serializer = HotelSerializer(hotel, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



