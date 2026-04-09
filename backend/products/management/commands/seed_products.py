from decimal import Decimal
from random import randint

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from products.models import Product, Review


IMAGE_BANK = {
    "Mobiles": [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=900&q=80",
    ],
    "Fashion": [
        "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80",
    ],
    "Home": [
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80",
    ],
    "Kitchen": [
        "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1506086679525-9d7a82b7f61a?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80",
    ],
    "Beauty": [
        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1625772452859-1c03d5bf1137?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80",
    ],
    "Sports": [
        "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80",
    ],
}

PRODUCT_SEEDS = [
    ("Mobiles", "Nova X1 5G Smartphone", "Nova", "108 MP camera with smooth 120 Hz AMOLED display", "#dbeafe"),
    ("Mobiles", "Orbit A7 Camera Phone", "Orbit", "50 MP portrait lens with clean Android experience", "#dbeafe"),
    ("Mobiles", "Vega Note Max", "Vega", "Large display phone with productivity stylus support", "#dbeafe"),
    ("Fashion", "Aster Linen Blend Shirt", "Aster", "Breathable resort collar shirt with soft drape finish", "#fee2e2"),
    ("Fashion", "Cove Tailored Trousers", "Cove", "Stretch waist formal trousers with sharp tapered profile", "#fee2e2"),
    ("Fashion", "Mira Everyday Sneakers", "Mira", "Cushioned everyday sneakers with grippy rubber outsole", "#fee2e2"),
    ("Home", "Harbor Accent Floor Lamp", "Harbor", "Soft ambient lamp with fabric shade and warm glow", "#dcfce7"),
    ("Home", "CalmNest Throw Cushion Set", "CalmNest", "Textured cushion covers with plush inserts for sofa refresh", "#dcfce7"),
    ("Home", "Oakline Entryway Bench", "Oakline", "Compact wooden bench with hidden shoe storage lid", "#dcfce7"),
    ("Kitchen", "ChefEase Nonstick Pan Set", "ChefEase", "Three-pan combo with induction base and cool handles", "#fef3c7"),
    ("Kitchen", "BrewCraft Pour Over Kit", "BrewCraft", "Glass carafe coffee set with reusable fine mesh dripper", "#fef3c7"),
    ("Kitchen", "FreshLock Pantry Jars", "FreshLock", "Clear stackable pantry containers with airtight lids", "#fef3c7"),
    ("Beauty", "GlowMist Vitamin C Serum", "GlowMist", "Lightweight serum for daily radiance and even-looking tone", "#fce7f3"),
    ("Beauty", "SilkRoot Hair Dryer", "SilkRoot", "Fast-dry hair dryer with ionic airflow and cool shot", "#fce7f3"),
    ("Beauty", "Aura Heated Styling Brush", "Aura", "Smooth-and-style brush for polished volume in minutes", "#fce7f3"),
    ("Sports", "StrideRun Smart Treadmill", "StrideRun", "Foldable treadmill with incline modes and app sync support", "#e0f2fe"),
    ("Sports", "PeakForm Yoga Mat Pro", "PeakForm", "Extra-thick yoga mat with alignment guide and carry strap", "#e0f2fe"),
    ("Sports", "TrailPulse Running Watch", "TrailPulse", "GPS sports watch with heart rate and interval tracking", "#e0f2fe"),
]


class Command(BaseCommand):
    help = "Seed SwiftCart demo products and reviews."

    def handle(self, *args, **options):
        Review.objects.all().delete()
        Product.objects.all().delete()

        products = []

        for index in range(50):
            category, title, brand, summary, tint = PRODUCT_SEEDS[index % len(PRODUCT_SEEDS)]
            gallery = IMAGE_BANK[category]
            price = Decimal(799 + (index * 430))
            original_price = price + Decimal(400 + (index % 5) * 250)
            rating = Decimal(f"{4 + ((index % 8) / 10):.1f}")
            badge = ["Top Rated", "Best Seller", "Budget Pick", "New Arrival"][index % 4]

            products.append(
                Product(
                    title=title,
                    slug=f"{slugify(title)}-{index + 1}",
                    description=f"{summary}. Designed for SwiftCart shoppers who want a clean storefront and fast delivery.",
                    summary=summary,
                    category=category,
                    brand=brand,
                    badge=badge,
                    image=gallery[0],
                    gallery=gallery,
                    tint=tint,
                    price=price,
                    original_price=original_price,
                    rating=rating,
                    stock=randint(5, 28),
                    seller=f"{brand} Official Store",
                    delivery="Delivery available by tomorrow in select cities",
                    discount_percent=round(((original_price - price) / original_price) * 100),
                    feature_bullets=[
                        summary,
                        "Fast delivery across major cities",
                        "Easy returns on eligible orders",
                    ],
                    specifications=[
                        {"label": "Brand", "value": brand},
                        {"label": "Category", "value": category},
                        {"label": "Delivery", "value": "Next day"},
                    ],
                    offers=[
                        "Instant savings already included",
                        "Eligible for selected bank offers",
                        "EMI available on eligible cards",
                    ],
                )
            )

        Product.objects.bulk_create(products)

        for product in Product.objects.all():
            Review.objects.bulk_create(
                [
                    Review(
                        product=product,
                        author="Aarav",
                        rating=5,
                        comment="Good quality, nice packaging, and worth the price.",
                    ),
                    Review(
                        product=product,
                        author="Diya",
                        rating=4,
                        comment="Looks like the photos and delivery was quick.",
                    ),
                ]
            )

        self.stdout.write(self.style.SUCCESS("Seeded SwiftCart products and reviews successfully."))
