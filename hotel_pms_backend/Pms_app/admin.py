from django.contrib import admin
from .models import (
    Hotel, 
    RoomCategory,
    Room, Reservation, 
    StaffRole, 
    Staff, 
    Expense


)
  


admin.site.register(Hotel)
admin.site.register(RoomCategory)
admin.site.register(Room)


admin.site.register(Reservation)
admin.site.register(StaffRole)
admin.site.register(Staff)
admin.site.register(Expense)
