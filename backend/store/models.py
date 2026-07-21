from django.db import models

class Product(models.Model):
    """
    Demonstrates ENCAPSULATION.
    Attributes are protected behind model logic, and updates to critical data like 
    stock quantities are handled via encapsulated model methods rather than direct field edits.
    """
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=100)
    stock = models.IntegerField(default=0)
    price = models.DecimalField(max_digits=10, decimal_places=2)

    def is_available(self):
        """Encapsulated check to determine if the product is in stock."""
        return self.stock > 0

    def reduce_stock(self, quantity):
        """Encapsulates stock reduction, ensuring stock cannot become negative."""
        if quantity <= 0:
            return False
        if self.stock >= quantity:
            self.stock -= quantity
            self.save()
            return True
        return False

    def add_stock(self, quantity):
        """Encapsulates stock additions, validating inputs."""
        if quantity > 0:
            self.stock += quantity
            self.save()
            return True
        return False

    def __str__(self):
        return f"{self.name} ({self.category}) - ${self.price}"


class Customer(models.Model):
    """
    Demonstrates COMPOSITION.
    A Customer "has a" Cart (defined via a One-to-One composition mapping).
    """
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=128) 

    def __str__(self):
        return f"{self.name} ({self.email})"


class Cart(models.Model):
    """
    Demonstrates COMPOSITION and ENCAPSULATION.
    A Cart is composed of CartItems. Cart manipulation operations are encapsulated in methods.
    """
    customer = models.OneToOneField(Customer, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)

    def add_product(self, product, quantity=1):
        """Encapsulated method to add a product to the cart, merging quantities if it already exists."""
        if quantity <= 0:
            return None
        item, created = CartItem.objects.get_or_create(cart=self, product=product)
        if not created:
            item.quantity += quantity
        else:
            item.quantity = quantity
        item.save()
        return item

    def remove_product(self, product):
        """Encapsulated method to remove a product entirely from the cart."""
        CartItem.objects.filter(cart=self, product=product).delete()

    def update_quantity(self, product, quantity):
        """Encapsulated method to update a product's cart quantity or remove if set to 0."""
        if quantity <= 0:
            self.remove_product(product)
        else:
            item = CartItem.objects.filter(cart=self, product=product).first()
            if item:
                item.quantity = quantity
                item.save()

    def clear_cart(self):
        """Encapsulated method to empty the cart."""
        self.items.all().delete()

    @property
    def total_price(self):
        """Encapsulated calculated property returning the total cost of all cart items."""
        return sum(item.cost for item in self.items.all())

    @property
    def total_items(self):
        """Encapsulated calculated property returning total quantity of items in the cart."""
        return sum(item.quantity for item in self.items.all())

    def __str__(self):
        return f"Cart for {self.customer.name}"


class CartItem(models.Model):
    """
    Demonstrates AGGREGATION & COMPOSITION.
    Part of the Cart composition, referencing a Product.
    """
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)

    @property
    def cost(self):
        """Encapsulated property calculating the cost of this specific cart line item."""
        return self.product.price * self.quantity

    def __str__(self):
        return f"{self.quantity} x {self.product.name} in Cart"


class Order(models.Model):
    """
    Demonstrates ASSOCIATION and COMPOSITION.
    An Order is associated with a Customer, and composed of multiple OrderItems.
    """
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Processing', 'Processing'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]

    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='orders')
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    payment_method = models.CharField(max_length=50, default='Cash')
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    def change_status(self, new_status):
        """Encapsulated state transition logic for the Order."""
        if new_status in dict(self.STATUS_CHOICES):
            self.status = new_status
            self.save()
            return True
        return False

    def __str__(self):
        return f"Order #{self.id} for {self.customer.name} - {self.status}"


class OrderItem(models.Model):
    """
    Demonstrates COMPOSITION.
    Part of the Order composition. It saves snapshots of product data (name and price) at purchase time.
    """
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True)
    product_name = models.CharField(max_length=200)
    price = models.DecimalField(max_digits=10, decimal_places=2)  # Price snapshot
    quantity = models.IntegerField(default=1)

    @property
    def cost(self):
        """Encapsulated property calculating the total cost of this specific order line item."""
        return self.price * self.quantity

    def __str__(self):
        return f"{self.quantity} x {self.product_name} in Order #{self.order.id}"
