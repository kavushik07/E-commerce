from __future__ import annotations

from decimal import Decimal

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.entities import (
    Address,
    Cart,
    CartItem,
    Category,
    Order,
    OrderItem,
    Payment,
    Product,
    Review,
    User,
    WishlistItem,
)

CATEGORIES = [
    {
        "name": "Interior Paint",
        "description": "Smooth finishes for indoor walls",
        "image_url": "https://images.unsplash.com/photo-1562259929-b4e1fd3aef09",
    },
    {
        "name": "Exterior Paint",
        "description": "Weather-resistant outdoor coatings",
        "image_url": "https://images.unsplash.com/photo-1505691938895-1758d7feb511",
    },
    {
        "name": "Primers",
        "description": "High-bond base coats",
        "image_url": "https://images.unsplash.com/photo-1503174971373-b1f69850bded",
    },
    {
        "name": "Wood Finishes",
        "description": "Protective coats for wooden surfaces",
        "image_url": "https://images.unsplash.com/photo-1481277542470-605612bd2d61",
    },
    {
        "name": "Spray Paint",
        "description": "Fast and even spray applications",
        "image_url": "https://images.unsplash.com/photo-1533158307587-828f0a76ef46",
    },
    {
        "name": "Tools",
        "description": "Brushes, rollers and accessories",
        "image_url": "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a",
    },
]

PRODUCTS = [
    {
        "name": "Velvet Matte White",
        "description": "Premium matte finish with low odor and rich coverage.",
        "price": Decimal("49.99"),
        "stock": 120,
        "category": "Interior Paint",
        "image_url": "https://images.unsplash.com/photo-1621905251918-48416bd8575a",
    },
    {
        "name": "Ocean Mist Teal",
        "description": "Calming interior tone suitable for bedroom and office walls.",
        "price": Decimal("54.99"),
        "stock": 80,
        "category": "Interior Paint",
        "image_url": "https://images.unsplash.com/photo-1493666438817-866a91353ca9",
    },
    {
        "name": "Monsoon Shield Exterior",
        "description": "Long-lasting acrylic exterior paint with UV protection.",
        "price": Decimal("74.50"),
        "stock": 75,
        "category": "Exterior Paint",
        "image_url": "https://images.unsplash.com/photo-1562259949-e8e7689d7828",
    },
    {
        "name": "Sunproof Ivory Coat",
        "description": "Fade-resistant exterior paint for hot and humid weather.",
        "price": Decimal("69.00"),
        "stock": 62,
        "category": "Exterior Paint",
        "image_url": "https://images.unsplash.com/photo-1473448912268-2022ce9509d8",
    },
    {
        "name": "BondMax Primer",
        "description": "Fast-dry primer for concrete, wood and gypsum board.",
        "price": Decimal("34.00"),
        "stock": 200,
        "category": "Primers",
        "image_url": "https://images.unsplash.com/photo-1523419409543-06cced8e1f5b",
    },
    {
        "name": "UltraGrip Base Primer",
        "description": "Heavy-bond base layer for rough indoor surfaces.",
        "price": Decimal("37.50"),
        "stock": 150,
        "category": "Primers",
        "image_url": "https://images.unsplash.com/photo-1556911220-bff31c812dba",
    },
    {
        "name": "Walnut Armor Finish",
        "description": "Durable satin finish that enhances natural wood grain.",
        "price": Decimal("41.90"),
        "stock": 55,
        "category": "Wood Finishes",
        "image_url": "https://images.unsplash.com/photo-1549187774-b4e9b0445b41",
    },
    {
        "name": "Oak Clear Protect",
        "description": "Transparent topcoat for doors, furniture and panels.",
        "price": Decimal("39.40"),
        "stock": 70,
        "category": "Wood Finishes",
        "image_url": "https://images.unsplash.com/photo-1519710164239-da123dc03ef4",
    },
    {
        "name": "QuickSpray Neon Lime",
        "description": "High-coverage spray paint with quick drying formula.",
        "price": Decimal("14.90"),
        "stock": 190,
        "category": "Spray Paint",
        "image_url": "https://images.unsplash.com/photo-1526045478516-99145907023c",
    },
    {
        "name": "QuickSpray Graphite Black",
        "description": "Smooth spray texture for metal and wood surfaces.",
        "price": Decimal("15.20"),
        "stock": 165,
        "category": "Spray Paint",
        "image_url": "https://images.unsplash.com/photo-1574263867128-a3d5c1b22f6d",
    },
    {
        "name": "Pro Glide Roller Set",
        "description": "9-inch roller frame with microfiber refills.",
        "price": Decimal("21.99"),
        "stock": 340,
        "category": "Tools",
        "image_url": "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a",
    },
    {
        "name": "Precision Angle Brush Pack",
        "description": "Fine-edge brush set for trims and corners.",
        "price": Decimal("18.75"),
        "stock": 260,
        "category": "Tools",
        "image_url": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40",
    },
]

DEMO_USER = {
    "email": "demo@chromora.com",
    "password": "Demo@12",
    "full_name": "Demo Shopper",
    "phone": "+1-212-555-0199",
}


def seed() -> None:
    db = SessionLocal()

    try:
        category_map: dict[str, Category] = {
            category.name: category for category in db.query(Category).all()
        }

        for payload in CATEGORIES:
            category = category_map.get(payload["name"])
            if category:
                category.description = payload["description"]
                category.image_url = payload["image_url"]
            else:
                category = Category(**payload)
                db.add(category)
                db.flush()
            category_map[category.name] = category

        product_map: dict[str, Product] = {
            product.name: product for product in db.query(Product).all()
        }

        for payload in PRODUCTS:
            category = category_map[payload["category"]]
            product = product_map.get(payload["name"])

            if product:
                product.description = payload["description"]
                product.price = payload["price"]
                product.stock = payload["stock"]
                product.category_id = category.id
                product.image_url = payload["image_url"]
            else:
                product = Product(
                    name=payload["name"],
                    description=payload["description"],
                    price=payload["price"],
                    stock=payload["stock"],
                    category_id=category.id,
                    image_url=payload["image_url"],
                )
                db.add(product)
                db.flush()

            product_map[product.name] = product

        user = db.query(User).filter(User.email == DEMO_USER["email"]).first()
        if not user:
            user = User(
                email=DEMO_USER["email"],
                password_hash=hash_password(DEMO_USER["password"]),
                full_name=DEMO_USER["full_name"],
                phone=DEMO_USER["phone"],
            )
            db.add(user)
            db.flush()

        cart = db.query(Cart).filter(Cart.user_id == user.id).first()
        if not cart:
            cart = Cart(user_id=user.id)
            db.add(cart)
            db.flush()

        address_count = db.query(Address).filter(Address.user_id == user.id).count()
        if address_count == 0:
            db.add_all(
                [
                    Address(
                        user_id=user.id,
                        label="Home",
                        line1="257 Thatcher Road St",
                        line2="Apt 6B",
                        city="Manhattan",
                        state="NY",
                        postal_code="10092",
                        country="USA",
                        is_default=True,
                    ),
                    Address(
                        user_id=user.id,
                        label="Office",
                        line1="104 Broadway",
                        line2="Floor 3",
                        city="New York",
                        state="NY",
                        postal_code="10007",
                        country="USA",
                        is_default=False,
                    ),
                ]
            )

        if db.query(CartItem).filter(CartItem.cart_id == cart.id).count() == 0:
            for name in ["Velvet Matte White", "Pro Glide Roller Set"]:
                product = product_map[name]
                db.add(
                    CartItem(
                        cart_id=cart.id,
                        product_id=product.id,
                        quantity=2 if name == "Velvet Matte White" else 1,
                        unit_price=product.price,
                    )
                )

        wishlist_count = db.query(WishlistItem).filter(WishlistItem.user_id == user.id).count()
        if wishlist_count == 0:
            for name in ["Ocean Mist Teal", "Walnut Armor Finish", "QuickSpray Neon Lime"]:
                db.add(WishlistItem(user_id=user.id, product_id=product_map[name].id))

        if db.query(Review).filter(Review.user_id == user.id).count() == 0:
            db.add_all(
                [
                    Review(
                        user_id=user.id,
                        product_id=product_map["Velvet Matte White"].id,
                        rating=5,
                        comment="Smooth application and excellent finish.",
                    ),
                    Review(
                        user_id=user.id,
                        product_id=product_map["Monsoon Shield Exterior"].id,
                        rating=4,
                        comment="Great weather resistance after two months.",
                    ),
                ]
            )

        if db.query(Order).filter(Order.user_id == user.id).count() == 0:
            order = Order(user_id=user.id, status="placed", total_amount=Decimal("126.48"))
            db.add(order)
            db.flush()

            db.add_all(
                [
                    OrderItem(
                        order_id=order.id,
                        product_id=product_map["Monsoon Shield Exterior"].id,
                        quantity=1,
                        unit_price=product_map["Monsoon Shield Exterior"].price,
                    ),
                    OrderItem(
                        order_id=order.id,
                        product_id=product_map["Precision Angle Brush Pack"].id,
                        quantity=2,
                        unit_price=product_map["Precision Angle Brush Pack"].price,
                    ),
                ]
            )

            payment = Payment(
                order_id=order.id,
                provider="mock-gateway",
                status="pending",
                amount=order.total_amount,
                transaction_ref=f"TXN-SEED-{order.id}",
            )
            db.add(payment)

        db.commit()
        print("Seed completed. Demo user: demo@chromora.com / Demo@12")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
