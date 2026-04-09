from decimal import Decimal

from django.conf import settings
from django.db import models


class Product(models.Model):
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255)
    description = models.TextField()
    summary = models.CharField(max_length=255)
    category = models.CharField(max_length=100)
    brand = models.CharField(max_length=120)
    badge = models.CharField(max_length=80, blank=True)
    image = models.URLField()
    gallery = models.JSONField(default=list, blank=True)
    tint = models.CharField(max_length=20, default="#ffffff")
    price = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    original_price = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=Decimal("0.0"))
    stock = models.PositiveIntegerField(default=0)
    seller = models.CharField(max_length=160, blank=True)
    delivery = models.CharField(max_length=255, blank=True)
    discount_percent = models.PositiveIntegerField(default=0)
    feature_bullets = models.JSONField(default=list, blank=True)
    specifications = models.JSONField(default=list, blank=True)
    offers = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return self.title


class Review(models.Model):
    product = models.ForeignKey(Product, related_name="reviews", on_delete=models.CASCADE)
    author = models.CharField(max_length=120)
    rating = models.PositiveSmallIntegerField(default=5)
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return f"{self.author} - {self.product.title}"


class Order(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="orders", on_delete=models.CASCADE)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    payment_method = models.CharField(max_length=80, default="UPI")
    status = models.CharField(max_length=40, default="pending")
    shipping_address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, related_name="order_items", on_delete=models.CASCADE)
    product_title = models.CharField(max_length=255)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))


class Address(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="addresses", on_delete=models.CASCADE)
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=20)
    line1 = models.CharField(max_length=255)
    line2 = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=120)
    state = models.CharField(max_length=120)
    postal_code = models.CharField(max_length=20)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_default", "-id"]

    def __str__(self):
        return f"{self.full_name} - {self.city}"


class CartItem(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="cart_items", on_delete=models.CASCADE)
    product = models.ForeignKey(Product, related_name="cart_entries", on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "product")
