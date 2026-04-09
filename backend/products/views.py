from django.db import models
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from django.contrib.auth import get_user_model

from .models import Address, CartItem, Order, Product
from .serializers import (
    AddressSerializer,
    CartItemSerializer,
    CartItemUpdateSerializer,
    LoginSerializer,
    OrderCreateSerializer,
    OrderSerializer,
    ProductSerializer,
    ReviewSerializer,
    SignupSerializer,
    UserSerializer,
)

User = get_user_model()


class ApiRootView(APIView):
    def get(self, request):
        return Response(
            {
                "message": "SwiftCart API",
                "products": request.build_absolute_uri("/api/products/"),
                "categories": request.build_absolute_uri("/api/categories/"),
            }
        )


class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = Product.objects.prefetch_related("reviews").all()
        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")

        if category and category.lower() != "all":
            queryset = queryset.filter(category__iexact=category)

        if search:
            queryset = queryset.filter(
                models.Q(title__icontains=search)
                | models.Q(summary__icontains=search)
                | models.Q(description__icontains=search)
                | models.Q(brand__icontains=search)
                | models.Q(category__icontains=search)
            )

        return queryset


class ProductDetailView(generics.RetrieveAPIView):
    serializer_class = ProductSerializer
    queryset = Product.objects.prefetch_related("reviews").all()


class ProductReviewCreateView(APIView):
    def post(self, request, product_id):
        product = generics.get_object_or_404(Product, pk=product_id)
        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(product=product)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class CategoryListView(APIView):
    def get(self, request):
        categories = list(Product.objects.order_by("category").values_list("category", flat=True).distinct())
        return Response({"results": categories})


class SignupView(APIView):
    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        Address.objects.create(
            user=user,
            full_name=user.first_name or "SwiftCart Customer",
            phone="9876543210",
            line1="Demo Address Line 1",
            line2="Near Central Market",
            city="Bengaluru",
            state="Karnataka",
            postal_code="560001",
            is_default=True,
        )
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(UserSerializer(serializer.validated_data["user"]).data)


class OrderCreateView(APIView):
    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    pagination_class = None

    def get_queryset(self):
        user_id = self.request.query_params.get("user_id")
        queryset = Order.objects.prefetch_related("items").all()
        if user_id:
            queryset = queryset.filter(user_id=user_id)
        return queryset


class AddressListCreateView(APIView):
    def get(self, request):
        user_id = request.query_params.get("user_id")
        if not user_id:
            return Response([], status=status.HTTP_200_OK)
        addresses = Address.objects.filter(user_id=user_id)
        return Response(AddressSerializer(addresses, many=True).data)

    def post(self, request):
        user = generics.get_object_or_404(User, pk=request.data.get("user_id"))
        serializer = AddressSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data.get("is_default"):
            Address.objects.filter(user=user).update(is_default=False)
        address = Address.objects.create(user=user, **serializer.validated_data)
        return Response(AddressSerializer(address).data, status=status.HTTP_201_CREATED)


class CartView(APIView):
    def get(self, request):
        user_id = request.query_params.get("user_id")
        if not user_id:
            return Response([], status=status.HTTP_200_OK)
        items = CartItem.objects.select_related("product").filter(user_id=user_id)
        return Response(CartItemSerializer(items, many=True).data)

    def post(self, request):
        serializer = CartItemUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = generics.get_object_or_404(User, pk=serializer.validated_data["user_id"])
        product = generics.get_object_or_404(Product, pk=serializer.validated_data["product_id"])
        quantity = serializer.validated_data["quantity"]

        if quantity == 0:
            CartItem.objects.filter(user=user, product=product).delete()
            items = CartItem.objects.select_related("product").filter(user=user)
            return Response(CartItemSerializer(items, many=True).data)

        cart_item, _ = CartItem.objects.get_or_create(user=user, product=product, defaults={"quantity": quantity})
        if cart_item.quantity != quantity:
            cart_item.quantity = quantity
            cart_item.save(update_fields=["quantity", "updated_at"])

        items = CartItem.objects.select_related("product").filter(user=user)
        return Response(CartItemSerializer(items, many=True).data, status=status.HTTP_200_OK)
