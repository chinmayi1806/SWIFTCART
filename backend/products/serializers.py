from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers

from .models import Address, CartItem, Order, OrderItem, Product, Review

User = get_user_model()


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ["id", "author", "rating", "comment", "created_at"]
        read_only_fields = ["id", "created_at"]


class ProductSerializer(serializers.ModelSerializer):
    reviews = ReviewSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "summary",
            "category",
            "brand",
            "badge",
            "image",
            "gallery",
            "tint",
            "price",
            "original_price",
            "rating",
            "stock",
            "seller",
            "delivery",
            "discount_percent",
            "feature_bullets",
            "specifications",
            "offers",
            "reviews",
        ]


class UserSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "first_name", "display_name"]

    def get_display_name(self, obj):
        return obj.first_name or obj.email.split("@")[0]


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            "id",
            "full_name",
            "phone",
            "line1",
            "line2",
            "city",
            "state",
            "postal_code",
            "is_default",
        ]

class SignupSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=120)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=6)

    def validate_email(self, value):
        email = value.lower()
        if User.objects.filter(username=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def create(self, validated_data):
        email = validated_data["email"].lower()
        return User.objects.create_user(
            username=email,
            email=email,
            first_name=validated_data["name"],
            password=validated_data["password"],
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        email = attrs["email"].lower()
        user = authenticate(username=email, password=attrs["password"])
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        attrs["user"] = user
        return attrs


class OrderItemCreateSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    quantity = serializers.IntegerField(min_value=1)
    price = serializers.DecimalField(max_digits=10, decimal_places=2)


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["id", "product_title", "quantity", "price"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ["id", "total_amount", "payment_method", "status", "shipping_address", "created_at", "items"]


class OrderCreateSerializer(serializers.Serializer):
    user_id = serializers.IntegerField()
    payment_method = serializers.CharField(max_length=80)
    address_id = serializers.IntegerField(required=False)
    items = OrderItemCreateSerializer(many=True)

    def create(self, validated_data):
        user = User.objects.get(pk=validated_data["user_id"])
        items = validated_data["items"]
        total = sum(item["price"] * item["quantity"] for item in items)
        shipping_address = ""

        address_id = validated_data.get("address_id")
        if address_id:
            address = Address.objects.get(pk=address_id, user=user)
            shipping_address = ", ".join(
                filter(
                    None,
                    [
                        address.full_name,
                        address.line1,
                        address.line2,
                        address.city,
                        address.state,
                        address.postal_code,
                        address.phone,
                    ],
                )
            )
        order = Order.objects.create(
            user=user,
            total_amount=total,
            payment_method=validated_data["payment_method"],
            status="placed",
            shipping_address=shipping_address,
        )

        for item in items:
            product = Product.objects.get(pk=item["id"])
            OrderItem.objects.create(
                order=order,
                product=product,
                product_title=item["name"],
                quantity=item["quantity"],
                price=item["price"],
            )

        return order


class CartItemSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source="product.id", read_only=True)
    name = serializers.CharField(source="product.title", read_only=True)
    brand = serializers.CharField(source="product.brand", read_only=True)
    category = serializers.CharField(source="product.category", read_only=True)
    image = serializers.CharField(source="product.image", read_only=True)
    price = serializers.DecimalField(source="product.price", max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ["id", "name", "brand", "category", "image", "price", "quantity"]


class CartItemUpdateSerializer(serializers.Serializer):
    user_id = serializers.IntegerField()
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=0)
