from django.urls import path

from .views import (
    home,
    admin_dashboard,
    admin_hotel_details,
    admin_hotels,
    admin_rooms_add,
    admin_room_category,
    admin_reservations,
    add_reservation,
    edit_reservation,
    delete_reservation,
    admin_guests,
    admin_payments,
    admin_reports,
    admin_add_hotels,
    add_rooms,
    add_room_category,
    admin_roles_permissions,
    add_staff_roles,
    add_staff,
    edit_staff,
    delete_staff,
    edit_staff_role,
    delete_staff_role,
    admin_expenses,
    add_expense,
    profile,
    edit_hotel,
    delete_hotel,
    edit_room_category,
    delete_room_category,
    edit_room,
    delete_room,
    RoomCategoryView,
    RoomView,
    ReservationView,
)

urlpatterns = [
    
    path('home/', home, name='home'),

    # Admin Static Template Pages
    path('admin-dashboard/', admin_dashboard, name='admin-dashboard'),
    path('admin-hotel-details/', admin_hotel_details, name='admin-hotel-details'),
    path('admin-hotels/', admin_hotels, name='admin-hotels'),
    path("add_hotel/",admin_add_hotels,name = "add_hotel"),
    path('edit-hotel/<int:hotel_id>/', edit_hotel, name='edit_hotel'),
    path('delete-hotel/<int:hotel_id>/', delete_hotel, name='delete_hotel'),
    path("add-rooms/",add_rooms,name = "add-rooms"),
    path('edit-room/<int:room_id>/', edit_room, name='edit_room'),
    path('delete-room/<int:room_id>/', delete_room, name='delete_room'),
    path('admin-rooms-add/', admin_rooms_add, name='admin-rooms-add'),
    path('admin-room-category/', admin_room_category, name='admin-room-category'),
    path("add-room-category/", add_room_category, name="add-room-category"),
    path('edit-room-category/<int:category_id>/', edit_room_category, name='edit_room_category'),
    path('delete-room-category/<int:category_id>/', delete_room_category, name='delete_room_category'),
    path('admin-reservations/', admin_reservations, name='admin-reservations'),
    path('add-reservation/', add_reservation, name='add_reservation'),
    path('edit-reservation/<int:res_id>/', edit_reservation, name='edit_reservation'),
    path('delete-reservation/<int:res_id>/', delete_reservation, name='delete_reservation'),
    path('admin-guests/', admin_guests, name='admin-guests'),
    path('admin-payments/', admin_payments, name='admin-payments'),
    path('admin-roles-permissions/', admin_roles_permissions, name='admin-roles-permissions'),
    path('add-staff-roles/', add_staff_roles, name='add-staff-roles'),
    path('add-staff/', add_staff, name='add_staff'),
    path('edit-staff/<int:staff_id>/', edit_staff, name='edit_staff'),
    path('delete-staff/<int:staff_id>/', delete_staff, name='delete_staff'),
    path('edit-staff-role/<int:role_id>/', edit_staff_role, name='edit_staff_role'),
    path('delete-staff-role/<int:role_id>/', delete_staff_role, name='delete_staff_role'),
    path('admin-reports/', admin_reports, name='admin-reports'),
    path('admin-expenses/', admin_expenses, name='admin-expenses'),
    path('add-expense/', add_expense, name='add-expense'),
    path('profile/', profile, name='profile'),

    # create for api for frontent

    # Get all + Create
    path('room-categories/', RoomCategoryView.as_view(), name='room-categories'),

    # Get one + Update + Delete
    path('room-categories/<int:room_cat_id>/', RoomCategoryView.as_view(), name='room-category-detail'),

    # Get Rooms
    path('rooms/', RoomView.as_view()),
    path('rooms/<int:room_id>/', RoomView.as_view()),
    
    # Get Reservations
    path( "reservations/", ReservationView.as_view(), name="reservations"),

    path( "reservations/<int:res_id>/", ReservationView.as_view(), name="reservation-detail"),
]



