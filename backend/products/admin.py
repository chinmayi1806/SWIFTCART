from django.contrib import admin

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "brand", "category", "price", "stock", "rating")
    list_filter = ("category", "brand")
    search_fields = ("title", "brand", "category")
