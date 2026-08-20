from django.test import TestCase
from django.urls import reverse


class AdminHotelsPageTests(TestCase):
    def test_admin_hotels_page_loads(self):
        response = self.client.get(reverse('admin-hotels'))

        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'Pms_app/admin/hotels.html')

    def test_add_hotel_page_loads(self):
        response = self.client.get(reverse('add_hotel'))

        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'Pms_app/admin/add_hotel.html')
