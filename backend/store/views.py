import email

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST
from django.shortcuts import get_object_or_404
from decimal import Decimal
import json

from .models import Product, Customer, Cart, CartItem, Order, OrderItem


# =====================================================================
# OOP POLYMORPHISM: Payment System
# =====================================================================
class PaymentMethod:
    """
    Demonstrates INHERITANCE and POLYMORPHISM.
    Base class representing a general payment method interface.
    """
    def __init__(self, amount):
        self.amount = Decimal(amount)

    def process(self):
        raise NotImplementedError("Subclasses must implement the process() method.")


class CardPayment(PaymentMethod):
    """
    Subclass of PaymentMethod. Overrides process() to simulate Card processing.
    """
    def __init__(self, amount, card_number, holder_name):
        super().__init__(amount)
        self.card_number = card_number
        self.holder_name = holder_name

    def process(self):
        # Encapsulated logic to validate and process credit/debit card details
        if not self.card_number or len(self.card_number) < 12:
            return False, "Invalid card number."

        last_four = self.card_number[-4:]
        return True, f"Card Payment of ${self.amount:.2f} successful. (Card ending in ...{last_four})"


class CashPayment(PaymentMethod):
    """
    Subclass of PaymentMethod. Overrides process() for Cash on Delivery.
    """
    def process(self):
        # Mark order as Pending payment on delivery
        return True, f"Cash on Delivery order of ${self.amount:.2f} registered. Payment due on arrival."


def process_payment_polymorphically(payment_processor):
    """
    Demonstrates POLYMORPHISM in action.
    This helper accepts any instance that inherits from PaymentMethod and executes
    the process() method without knowing the concrete class.
    """
    return payment_processor.process()


# =====================================================================
# JSON REST API Views
# =====================================================================

@require_GET
def api_session(request):
    """Returns current session state (kept for backward compatibility, but stateless now)."""
    return JsonResponse({
        "role": None,
        "customer_id": None,
        "customer_name": None,
        "customer_email": None,
        "message": "This API is stateless. Use login to get credentials and pass them with requests."
    })


@require_GET
def api_customers(request):
    """Returns a list of all customers."""
    customers = Customer.objects.all()
    data = [
        {"id": c.id, "name": c.name, "email": c.email}
        for c in customers
    ]
    return JsonResponse(data, safe=False)

@csrf_exempt
@require_POST
def api_register(request):
    data=json.loads(request.body)
    if data:
        name=data.get("name")
        email=data.get("email")
        password=data.get("password")
     # Check if customer already exists
        customer = Customer.objects.filter(email=email).first()
        if customer:
            if customer.email == email:
                return JsonResponse({
                    "success": False,
                    "message": "Customer already exists.please login"
                }, status=400)
        else:
            customer = Customer.objects.create(name=name,email=email, password=password)
            return JsonResponse({
                "success": True,
                "message": "User registered successfully. Please login."
            }, status=201)


@csrf_exempt
@require_POST
def api_login(request): #request contains the httpmethod,headers,data as body(bjson format)
    """
    Accepts JSON body {role, name?, email?}.
    If Manager, returns manager role confirmation.
    If Customer, finds/creates customer and cart, returns customer data.
    """
    try:
        data = json.loads(request.body) #converts the bjson string to a python dictionary
    except json.JSONDecodeError:    #to handle request body with non json format data which json.loads() wouldnt understand
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    role = data.get("role")

    if role == "Manager":
        return JsonResponse({
            "success": True,
            "role": "Manager",
            "message": "Logged in as Store Manager."
        })

    elif role == "Customer":
        name = data.get("name")
        email = data.get("email")
        password = data.get("password")
        
        if not email or not password:
            return JsonResponse({
                "success": False,
                "message": "Email and Password are required for Customers."
            }, status=400)
        
        existing_customer = Customer.objects.filter(email=email).first()
        if not existing_customer:
            return JsonResponse({
                "success": False,
                "message": "Customer not found. Please register first."
            }, status=404)
        else:
            if existing_customer.password != password:
                return JsonResponse({
                    "success": False,
                    "message": "Incorrect password. Please try again."
                }, status=400)
            name = existing_customer
        # Create Cart if not exists (Composition setup)
        if not hasattr(name, "cart"):
            Cart.objects.create(customer=name)

        return JsonResponse({
            "success": True,
            "role": "Customer",
            "customer_id": name.id,
            "customer_name": name.name,
            "message": f"Welcome back, {name.name}!"
        })

    return JsonResponse({"success": False, "message": "Invalid role."}, status=400)


@csrf_exempt
@require_POST
def api_logout(request):
    """Logout is a client-side action in stateless mode."""
    return JsonResponse({"success": True, "message": "Logged out. Clear local credentials."})


# ---------------------------------------------------------------------
# Product Views
# ---------------------------------------------------------------------

@require_GET
def api_products(request):
    """Returns all products."""
    products = Product.objects.all()
    data = [
        {
            "id": p.id,
            "name": p.name,
            "category": p.category,
            "stock": p.stock,
            "price": float(p.price),
            "is_available": p.is_available(),
        }
        for p in products
    ]
    return JsonResponse(data, safe=False)

# ---------------------------------------------------------------------
# Cart Views (Customer)
# ---------------------------------------------------------------------

def _get_customer_or_error(request, data=None):
    """Helper to extract customer_id from query params (GET) or JSON body (POST)."""
    if data:
        customer_id = data.get("customer_id")
    else:
        customer_id = request.GET.get("customer_id")

    if not customer_id:
        return None, JsonResponse({"error": "Access denied. customer_id is required."}, status=403)

    try:
        customer = Customer.objects.get(id=customer_id)
    except Customer.DoesNotExist:
        return None, JsonResponse({"error": "Customer not found."}, status=404)

    return customer, None


@require_GET
def api_cart(request):
    """Returns the cart for a customer. Requires ?customer_id=X."""
    customer, error = _get_customer_or_error(request)
    if error:
        return error

    try:
        cart = customer.cart
    except Cart.DoesNotExist:
        return JsonResponse({"items": [], "total_items": 0, "total_price": 0.0})

    items = []
    for item in cart.items.select_related("product").all():
        items.append({
            "id": item.id,
            "product_id": item.product.id,
            "product_name": item.product.name,
            "product_category": item.product.category,
            "product_price": float(item.product.price),
            "quantity": item.quantity,
            "cost": float(item.cost),
        })

    return JsonResponse({
        "items": items,
        "total_items": cart.total_items,
        "total_price": float(cart.total_price),
    })


@csrf_exempt
@require_POST
def api_cart_add(request):
    """Adds a product to the customer's cart. Accepts {customer_id, product_id, quantity}."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    customer, error = _get_customer_or_error(request, data)
    if error:
        return error

    product_id = data.get("product_id")
    quantity = int(data.get("quantity", 1))

    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return JsonResponse({"success": False, "message": "Product not found."}, status=404)

    if product.stock >= quantity:
        cart = customer.cart
        cart.add_product(product, quantity)
        return JsonResponse({
            "success": True,
            "message": f"Added {quantity} x '{product.name}' to your cart."
        })
    else:
        return JsonResponse({
            "success": False,
            "message": f"Cannot add. Only {product.stock} units of '{product.name}' available."
        }, status=400)


@csrf_exempt
@require_POST
def api_cart_update(request):
    """Updates cart item quantity. Accepts {customer_id, product_id, quantity}."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    customer, error = _get_customer_or_error(request, data)
    if error:
        return error

    product_id = data.get("product_id")
    quantity = int(data.get("quantity", 1))

    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return JsonResponse({"success": False, "message": "Product not found."}, status=404)

    if quantity > product.stock:
        return JsonResponse({
            "success": False,
            "message": f"Failed to update. Only {product.stock} units available."
        }, status=400)

    cart = customer.cart
    cart.update_quantity(product, quantity)
    return JsonResponse({"success": True, "message": "Cart updated."})


@csrf_exempt
@require_POST
def api_cart_remove(request):
    """Removes a product from the cart. Accepts {customer_id, product_id}."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    customer, error = _get_customer_or_error(request, data)
    if error:
        return error

    product_id = data.get("product_id")

    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return JsonResponse({"success": False, "message": "Product not found."}, status=404)

    cart = customer.cart
    cart.remove_product(product)
    return JsonResponse({"success": True, "message": "Product removed from cart."})


@csrf_exempt
@require_POST
def api_cart_clear(request):
    """Clears the customer's cart. Accepts {customer_id}."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    customer, error = _get_customer_or_error(request, data)
    if error:
        return error

    cart = customer.cart
    cart.clear_cart()
    return JsonResponse({"success": True, "message": "Cart cleared."})


# ---------------------------------------------------------------------
# Checkout & Orders (Customer)
# ---------------------------------------------------------------------

@csrf_exempt
@require_POST
def api_checkout(request):
    """
    Processes checkout. Accepts {customer_id, payment_type, card_number?, holder_name?}.
    Uses polymorphic payment system.
    """
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    customer, error = _get_customer_or_error(request, data)
    if error:
        return error

    cart = customer.cart

    if cart.total_items == 0:
        return JsonResponse({"success": False, "message": "Your cart is empty."}, status=400)

    payment_type = data.get("payment_type")
    amount = cart.total_price

    # Instantiate polymorphic payment processor
    if payment_type == "Card":
        card_number = data.get("card_number", "")
        holder_name = data.get("holder_name", "")
        processor = CardPayment(amount, card_number, holder_name)
    else:
        processor = CashPayment(amount)

    # Process payment polymorphically
    success, payment_message = process_payment_polymorphically(processor)

    if success:
        # Check stocks one last time before finalizing
        for item in cart.items.all():
            if item.product.stock < item.quantity:
                return JsonResponse({
                    "success": False,
                    "message": f"Sorry, '{item.product.name}' went out of stock before checkout."
                }, status=400)

        # Create Order (Composition/Association mapping)
        order = Order.objects.create(
            customer=customer,
            payment_method=payment_type,
            total_price=amount,
            status="Pending" if payment_type == "Cash" else "Processing"
        )

        # Add OrderItems and Reduce Product Stocks
        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                product_name=item.product.name,
                price=item.product.price,
                quantity=item.quantity
            )
            # Encapsulated stock deduction
            item.product.reduce_stock(item.quantity)

        # Clear Customer Cart
        cart.clear_cart()

        return JsonResponse({
            "success": True,
            "message": f"Order #{order.id} placed successfully! {payment_message}",
            "order_id": order.id
        })
    else:
        return JsonResponse({
            "success": False,
            "message": f"Payment Failed: {payment_message}"
        }, status=400)


@require_GET
def api_orders(request):
    """Returns order history for a customer. Requires ?customer_id=X."""
    customer, error = _get_customer_or_error(request)
    if error:
        return error

    orders = customer.orders.all().order_by("-created_at")
    data = []
    for order in orders:
        items = [
            {
                "product_name": item.product_name,
                "price": float(item.price),
                "quantity": item.quantity,
                "cost": float(item.cost),
            }
            for item in order.items.all()
        ]
        data.append({
            "id": order.id,
            "status": order.status,
            "payment_method": order.payment_method,
            "total_price": float(order.total_price),
            "created_at": order.created_at.isoformat(),
            "items": items,
        })

    return JsonResponse(data, safe=False)


# ---------------------------------------------------------------------
# Manager Views
# ---------------------------------------------------------------------

def _check_manager_role(data):
    """Helper to verify manager role from JSON body."""
    role = data.get("role")
    if role != "Manager":
        return JsonResponse({"error": "Access denied. Manager role required."}, status=403)
    return None


@csrf_exempt
@require_POST
def api_manager_add_product(request):
    """Adds a new product. Accepts {role, name, category, stock, price}."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    error = _check_manager_role(data)
    if error:
        return error

    name = data.get("name")
    category = data.get("category")
    stock = int(data.get("stock", 0))
    price = Decimal(str(data.get("price", "0.00")))

    Product.objects.create(name=name, category=category, stock=stock, price=price)
    return JsonResponse({"success": True, "message": f"Product '{name}' added successfully."})


@csrf_exempt
@require_POST
def api_manager_update_stock(request):
    """Updates product stock. Accepts {role, product_id, stock_change}."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    error = _check_manager_role(data)
    if error:
        return error

    product_id = data.get("product_id")
    stock_change = int(data.get("stock_change", 0))

    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return JsonResponse({"success": False, "message": "Product not found."}, status=404)

    if stock_change > 0:
        product.add_stock(stock_change)
        return JsonResponse({"success": True, "message": f"Added stock to '{product.name}'."})
    elif stock_change < 0:
        success = product.reduce_stock(abs(stock_change))
        if success:
            return JsonResponse({"success": True, "message": f"Reduced stock of '{product.name}'."})
        else:
            return JsonResponse({
                "success": False,
                "message": f"Cannot reduce stock of '{product.name}' below 0."
            }, status=400)
    else:
        return JsonResponse({"success": False, "message": "No stock change provided."}, status=400)


@csrf_exempt
@require_POST
def api_manager_delete_product(request):
    """Deletes a product. Accepts {role, product_id}."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    error = _check_manager_role(data)
    if error:
        return error

    product_id = data.get("product_id")

    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return JsonResponse({"success": False, "message": "Product not found."}, status=404)

    name = product.name
    product.delete()
    return JsonResponse({"success": True, "message": f"Product '{name}' removed successfully."})


@require_GET
def api_manager_orders(request):
    """Returns all orders with customer info. Requires ?role=Manager."""
    role = request.GET.get("role")
    if role != "Manager":
        return JsonResponse({"error": "Access denied. Manager role required."}, status=403)

    orders = Order.objects.all().order_by("-created_at")
    data = []
    for order in orders:
        items = [
            {
                "product_name": item.product_name,
                "price": float(item.price),
                "quantity": item.quantity,
                "cost": float(item.cost),
            }
            for item in order.items.all()
        ]
        data.append({
            "id": order.id,
            "customer_name": order.customer.name,
            "customer_email": order.customer.email,
            "status": order.status,
            "payment_method": order.payment_method,
            "total_price": float(order.total_price),
            "created_at": order.created_at.isoformat(),
            "items": items,
        })

    return JsonResponse(data, safe=False)


@csrf_exempt
@require_POST
def api_manager_update_order_status(request):
    """Updates order status. Accepts {role, order_id, status}."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "message": "Invalid JSON."}, status=400)

    error = _check_manager_role(data)
    if error:
        return error

    order_id = data.get("order_id")
    new_status = data.get("status")

    try:
        order = Order.objects.get(id=order_id)
    except Order.DoesNotExist:
        return JsonResponse({"success": False, "message": "Order not found."}, status=404)

    success = order.change_status(new_status)
    if success:
        return JsonResponse({
            "success": True,
            "message": f"Order #{order.id} status updated to {new_status}."
        })
    else:
        return JsonResponse({
            "success": False,
            "message": f"Invalid status '{new_status}'."
        }, status=400)
