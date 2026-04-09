from django.urls import path

from .views import (
    AddressListCreateView,
    ApiRootView,
    CartView,
    CategoryListView,
    LoginView,
    OrderCreateView,
    OrderListView,
    ProductDetailView,
    ProductListView,
    ProductReviewCreateView,
    SignupView,
)


urlpatterns = [
    path("", ApiRootView.as_view(), name="api-root"),
    path("auth/signup/", SignupView.as_view(), name="signup"),
    path("auth/login/", LoginView.as_view(), name="login"),
    path("addresses/", AddressListCreateView.as_view(), name="address-list-create"),
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("cart/", CartView.as_view(), name="cart"),
    path("orders/", OrderListView.as_view(), name="order-list"),
    path("orders/create/", OrderCreateView.as_view(), name="order-create"),
    path("products/", ProductListView.as_view(), name="product-list"),
    path("products/<int:pk>/", ProductDetailView.as_view(), name="product-detail"),
    path("products/<int:product_id>/reviews/", ProductReviewCreateView.as_view(), name="product-review-create"),
]
