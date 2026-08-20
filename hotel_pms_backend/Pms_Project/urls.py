from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('', include('Pms_app.urls')),
    path('admin/', admin.site.urls),
    path('api/', include('Pms_app.urls')),  
]