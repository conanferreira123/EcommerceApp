from django.test import TestCase
from decimal import Decimal
from .models import Product, Customer, Cart, CartItem, Order, OrderItem
from .views import CardPayment, CashPayment, process_payment_polymorphically

class ProductEncapsulationTests(TestCase):
    def setUp(self):
        self.product = Product.objects.create(
            name="Mechanical Keyboard",
            category="Electronics",
            stock=10,
            price=Decimal("89.99")
        )

    def test_is_available(self):
        self.assertTrue(self.product.is_available())
        
        self.product.stock = 0
        self.product.save()
        self.assertFalse(self.product.is_available())

    def test_stock_reduction_encapsulation(self):
        # Reduce stock successfully
        success = self.product.reduce_stock(4)
        self.assertTrue(success)
        self.assertEqual(self.product.stock, 6)

        # Fail to reduce stock when requesting more than available
        success_fail = self.product.reduce_stock(10)
        self.assertFalse(success_fail)
        self.assertEqual(self.product.stock, 6) # Stock should remain unchanged

    def test_stock_addition_encapsulation(self):
        # Add stock successfully
        success = self.product.add_stock(5)
        self.assertTrue(success)
        self.assertEqual(self.product.stock, 15)

        # Fail to add negative stock
        success_fail = self.product.add_stock(-3)
        self.assertFalse(success_fail)
        self.assertEqual(self.product.stock, 15)


class CartCompositionTests(TestCase):
    def setUp(self):
        self.customer = Customer.objects.create(
            name="Alice Smith",
            email="alice@example.com"
        )
        self.cart = Cart.objects.create(customer=self.customer)
        
        self.p1 = Product.objects.create(name="Mouse", category="Electronics", stock=15, price=Decimal("20.00"))
        self.p2 = Product.objects.create(name="Notebook", category="Stationery", stock=5, price=Decimal("5.00"))

    def test_add_and_remove_products_in_cart(self):
        # Adding items (Composition)
        item1 = self.cart.add_product(self.p1, 2)
        item2 = self.cart.add_product(self.p2, 1)
        
        self.assertEqual(self.cart.total_items, 3)
        self.assertEqual(self.cart.total_price, Decimal("45.00"))
        
        # Check quantities mapping
        self.assertEqual(item1.quantity, 2)
        self.assertEqual(item1.cost, Decimal("40.00"))

        # Update quantities
        self.cart.update_quantity(self.p1, 1)
        self.assertEqual(self.cart.total_items, 2)
        self.assertEqual(self.cart.total_price, Decimal("25.00"))

        # Remove item
        self.cart.remove_product(self.p2)
        self.assertEqual(self.cart.total_items, 1)
        self.assertEqual(self.cart.total_price, Decimal("20.00"))

        # Clear cart
        self.cart.clear_cart()
        self.assertEqual(self.cart.total_items, 0)
        self.assertEqual(self.cart.total_price, 0)


class PaymentPolymorphismTests(TestCase):
    def test_card_payment_polymorphism(self):
        card_processor = CardPayment(Decimal("100.50"), "1111222233334444", "John Doe")
        success, msg = process_payment_polymorphically(card_processor)
        self.assertTrue(success)
        self.assertIn("Card Payment of $100.50 successful.", msg)
        self.assertIn("...4444", msg)

    def test_card_payment_invalid(self):
        card_processor = CardPayment(Decimal("10.00"), "123", "John Doe")
        success, msg = process_payment_polymorphically(card_processor)
        self.assertFalse(success)
        self.assertEqual(msg, "Invalid card number.")

    def test_cash_payment_polymorphism(self):
        cash_processor = CashPayment(Decimal("45.00"))
        success, msg = process_payment_polymorphically(cash_processor)
        self.assertTrue(success)
        self.assertIn("Cash on Delivery order of $45.00 registered.", msg)


class ViewRenderingTests(TestCase):
    def setUp(self):
        self.customer = Customer.objects.create(
            name="Bob Jones",
            email="bob@example.com"
        )
        self.cart = Cart.objects.create(customer=self.customer)

    def test_login_page_renders(self):
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'store/login.html')

    def test_customer_dashboard_renders(self):
        session = self.client.session
        session['role'] = 'Customer'
        session['customer_id'] = self.customer.id
        session.save()

        response = self.client.get('/dashboard/')
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'store/customer_dashboard.html')

    def test_cart_page_renders(self):
        session = self.client.session
        session['role'] = 'Customer'
        session['customer_id'] = self.customer.id
        session.save()

        response = self.client.get('/cart/')
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'store/cart.html')

    def test_checkout_page_renders(self):
        session = self.client.session
        session['role'] = 'Customer'
        session['customer_id'] = self.customer.id
        session.save()
        
        # Add item so checkout is allowed
        p = Product.objects.create(name="Notebook", category="Stationery", stock=5, price=Decimal("5.00"))
        self.cart.add_product(p, 1)

        response = self.client.get('/checkout/')
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'store/checkout.html')

    def test_manager_dashboard_renders(self):
        session = self.client.session
        session['role'] = 'Manager'
        session.save()

        response = self.client.get('/manager/')
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, 'store/manager_dashboard.html')

